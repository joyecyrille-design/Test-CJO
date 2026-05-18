import React from 'react';
import { Prospect } from '../../types';

interface CommunicationPreferencesProps {
  prospect: Prospect;
}

const getLanguageLabel = (lang: string): string => {
  const labels: Record<string, string> = {
    fr: '🇫🇷 French',
    en: '🇬🇧 English',
    de: '🇩🇪 German',
    it: '🇮🇹 Italian',
    es: '🇪🇸 Spanish',
    other: 'Other',
  };
  return labels[lang] || lang;
};

const getToneLabel = (tone: string): string => {
  const labels: Record<string, string> = {
    formal_distant: 'Formal Distant',
    formal_warm: 'Formal Warm',
    familiar: 'Familiar',
  };
  return labels[tone] || tone;
};

export default function CommunicationPreferences({ prospect }: CommunicationPreferencesProps) {
  const prefs = prospect.communicationPreferences;

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
      <h2 className="text-lg font-serif font-semibold text-gold mb-4">Communication Preferences</h2>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Language</p>
            <p className="text-slate-300">{getLanguageLabel(prefs.language)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Gender</p>
            <p className="text-slate-300 capitalize">{prefs.gender.replace('_', ' ')}</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Tone/Register</p>
          <p className="text-slate-300">{getToneLabel(prefs.toneRegister)}</p>
        </div>

        <div className="bg-navy-700 rounded p-3">
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">AI Salutation Preview</p>
          <p className="text-slate-200 font-mono text-sm">
            {prefs.salutationOverride ||
              `AI will address as: [Generated based on ${prefs.language.toUpperCase()} preferences]`}
          </p>
        </div>

        <div className="p-3 bg-amber-900/20 border border-amber-700 rounded">
          <p className="text-xs text-amber-300 font-semibold mb-1">📝 Note</p>
          <p className="text-xs text-amber-200">
            All AI-generated content respects these preferences. Salutation override, if set, always takes
            precedence.
          </p>
        </div>
      </div>
    </div>
  );
}
