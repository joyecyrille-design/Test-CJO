import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import Anthropic from '@anthropic-ai/sdk';
import { Zap, AlertCircle } from 'lucide-react';
import {
  generateJourneyPlan,
  generateCallMeetingTrigger,
  generateProspectSummary,
  detectContentGap,
  generateNarrativeThread,
  draftOutreach,
} from '../../services/anthropicService';
import { Prospect } from '../../types';

interface AIRecommendationsProps {
  prospectId: string;
}

export default function AIRecommendations({ prospectId }: AIRecommendationsProps) {
  const { getProspectById, funds, getProspectInteractions, getProspectPlannedContent, settings } =
    useAppContext();

  const prospect = getProspectById(prospectId);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'trigger' | 'brief' | 'gap' | 'draft'>('trigger');
  const [result, setResult] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!prospect) return null;

  const getClient = (): Anthropic | null => {
    if (!settings.apiKey) {
      setError('API key not configured. Please go to Settings.');
      return null;
    }
    return new Anthropic({ apiKey: settings.apiKey });
  };

  const handleGetTrigger = async () => {
    const client = getClient();
    if (!client) return;

    setLoading(true);
    setError('');
    try {
      const interactions = getProspectInteractions(prospectId);
      const rec = await generateCallMeetingTrigger(client, prospect, interactions);
      setResult(
        `Action: ${rec.actionTrigger.toUpperCase()}\n\nRationale:\n${rec.rationale}\n${
          rec.suggestedMessage ? `\nMessage: ${rec.suggestedMessage}` : ''
        }\n${
          rec.suggestedTalkingPoints && rec.suggestedTalkingPoints.length > 0
            ? `\nTalking Points:\n${rec.suggestedTalkingPoints.map((p) => `• ${p}`).join('\n')}`
            : ''
        }`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generating recommendation');
    } finally {
      setLoading(false);
    }
  };

  const handleGetBrief = async () => {
    const client = getClient();
    if (!client) return;

    setLoading(true);
    setError('');
    try {
      const interactions = getProspectInteractions(prospectId);
      const workingLanguage = settings.workingLanguage === 'fr' ? 'fr' : 'en';
      const brief = await generateProspectSummary(client, prospect, interactions, workingLanguage);
      setResult(brief);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generating brief');
    } finally {
      setLoading(false);
    }
  };

  const handleDetectGap = async () => {
    const client = getClient();
    if (!client) return;

    setLoading(true);
    setError('');
    try {
      const interactions = getProspectInteractions(prospectId);
      const gap = await detectContentGap(client, prospect, interactions, funds);
      if (gap.hasGap) {
        setResult(`⚠️ Content Gap Detected!\n\nNo touchpoint in 6+ weeks.\n\nRecommendation:\n${gap.recommendation}`);
      } else {
        setResult('✅ Prospect is up-to-date on content schedule.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error detecting gap');
    } finally {
      setLoading(false);
    }
  };

  const handleDraftMessage = async () => {
    const client = getClient();
    if (!client) return;

    setLoading(true);
    setError('');
    try {
      const channel = prospect.contact.preferredChannel as 'email' | 'linkedin' | 'whatsapp' | 'sms';
      const draft = await draftOutreach(client, prospect, channel, 'Checking in on fund strategy fit');
      setResult(draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error drafting message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6 sticky top-20">
      <h2 className="text-lg font-serif font-semibold text-gold mb-4 flex items-center gap-2">
        <Zap size={20} />
        AI Recommendations
      </h2>

      {!settings.apiKey && (
        <div className="p-3 bg-red-900/20 border border-red-700 rounded mb-4 text-sm text-red-300">
          <p className="flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>Configure your API key in Settings to use AI features.</span>
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => {
            setActiveTab('trigger');
            setResult('');
          }}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            activeTab === 'trigger'
              ? 'bg-gold text-navy-900'
              : 'bg-navy-700 text-slate-300 hover:bg-navy-600'
          }`}
        >
          Action
        </button>
        <button
          onClick={() => {
            setActiveTab('brief');
            setResult('');
          }}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            activeTab === 'brief'
              ? 'bg-gold text-navy-900'
              : 'bg-navy-700 text-slate-300 hover:bg-navy-600'
          }`}
        >
          Brief
        </button>
        <button
          onClick={() => {
            setActiveTab('gap');
            setResult('');
          }}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            activeTab === 'gap'
              ? 'bg-gold text-navy-900'
              : 'bg-navy-700 text-slate-300 hover:bg-navy-600'
          }`}
        >
          Gap
        </button>
        <button
          onClick={() => {
            setActiveTab('draft');
            setResult('');
          }}
          className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
            activeTab === 'draft'
              ? 'bg-gold text-navy-900'
              : 'bg-navy-700 text-slate-300 hover:bg-navy-600'
          }`}
        >
          Draft
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="bg-navy-700 rounded p-3 mb-4 max-h-96 overflow-y-auto">
          <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap break-words">{result}</pre>
        </div>
      )}

      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded p-3 mb-4 text-xs text-red-300">
          {error}
        </div>
      )}

      {/* Buttons */}
      {activeTab === 'trigger' && (
        <button
          onClick={handleGetTrigger}
          disabled={loading || !settings.apiKey}
          className="w-full bg-accent text-navy-900 font-semibold py-2 rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Analyzing...' : 'Get Action Trigger'}
        </button>
      )}

      {activeTab === 'brief' && (
        <button
          onClick={handleGetBrief}
          disabled={loading || !settings.apiKey}
          className="w-full bg-accent text-navy-900 font-semibold py-2 rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Generating...' : 'Generate Call Brief'}
        </button>
      )}

      {activeTab === 'gap' && (
        <button
          onClick={handleDetectGap}
          disabled={loading || !settings.apiKey}
          className="w-full bg-accent text-navy-900 font-semibold py-2 rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Checking...' : 'Check for Content Gap'}
        </button>
      )}

      {activeTab === 'draft' && (
        <button
          onClick={handleDraftMessage}
          disabled={loading || !settings.apiKey}
          className="w-full bg-accent text-navy-900 font-semibold py-2 rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Drafting...' : `Draft ${prospect.contact.preferredChannel}`}
        </button>
      )}

      <p className="text-xs text-slate-500 mt-3 text-center">
        Powered by Claude Opus 4.8
      </p>
    </div>
  );
}
