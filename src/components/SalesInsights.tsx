import React, { useMemo, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import Anthropic from '@anthropic-ai/sdk';
import {
  Sparkles,
  AlertCircle,
  AlertTriangle,
  TrendingUp,
  Info,
  CheckCircle2,
  Circle,
  Trash2,
  Clock,
  PhoneCall,
  Mail,
  CalendarDays,
  Eye,
} from 'lucide-react';
import { generateSalesBriefing } from '../services/anthropicService';
import { Interaction, InsightSeverity, TaskPriority } from '../types';

interface SalesInsightsProps {
  onSelectProspect: (prospectId: string) => void;
}

const DAY_MS = 1000 * 60 * 60 * 24;
const STALE_DAYS = 21;

const priorityOrder: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

const priorityStyles: Record<TaskPriority, string> = {
  high: 'bg-red-900/30 text-red-300 border-red-700',
  medium: 'bg-amber-900/30 text-amber-300 border-amber-700',
  low: 'bg-navy-700 text-slate-400 border-navy-600',
};

const severityIcons: Record<InsightSeverity, React.ReactNode> = {
  opportunity: <TrendingUp size={16} className="text-green-400 mt-0.5 flex-shrink-0" />,
  warning: <AlertTriangle size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />,
  info: <Info size={16} className="text-accent mt-0.5 flex-shrink-0" />,
};

export default function SalesInsights({ onSelectProspect }: SalesInsightsProps) {
  const { prospects, interactions, settings, tasks, briefing, setBriefingResult, toggleTask, deleteTask, getProspectById } =
    useAppContext();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Computed reports — no AI required, always up to date
  const reports = useMemo(() => {
    const now = Date.now();

    const lastTouch = (prospectId: string): number | null => {
      const dates = interactions
        .filter((i) => i.prospectId === prospectId)
        .map((i) => new Date(i.date).getTime());
      return dates.length ? Math.max(...dates) : null;
    };

    const stale = prospects
      .map((p) => {
        const touch = lastTouch(p.id);
        const days = touch === null ? Infinity : Math.floor((now - touch) / DAY_MS);
        return { prospect: p, days };
      })
      .filter((s) => s.days >= STALE_DAYS)
      .sort((a, b) => b.days - a.days);

    // Most recent interaction per prospect that left a pending next action
    const pendingActions = prospects
      .map((p) => {
        const latest = interactions
          .filter((i) => i.prospectId === p.id && i.nextAction)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        return latest ? { prospect: p, interaction: latest } : null;
      })
      .filter((x): x is { prospect: (typeof prospects)[number]; interaction: Interaction } => x !== null)
      .sort((a, b) => new Date(a.interaction.date).getTime() - new Date(b.interaction.date).getTime());

    const weekAgo = now - 7 * DAY_MS;
    const thisWeek = interactions.filter((i) => new Date(i.date).getTime() >= weekAgo);
    const activity = {
      emails: thisWeek.filter((i) => i.type === 'email_sent').length,
      calls: thisWeek.filter((i) => i.type === 'call_made').length,
      meetings: thisWeek.filter((i) => i.type === 'meeting_held').length,
      total: thisWeek.length,
    };

    return { stale, pendingActions, activity };
  }, [prospects, interactions]);

  const openTasks = useMemo(
    () => [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || priorityOrder[a.priority] - priorityOrder[b.priority]),
    [tasks]
  );

  const handleGenerate = async () => {
    if (!settings.apiKey) {
      setError('API key not configured. Please go to Settings.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const client = new Anthropic({ apiKey: settings.apiKey });
      const workingLanguage = settings.workingLanguage === 'fr' ? 'fr' : 'en';
      const result = await generateSalesBriefing(client, prospects, interactions, workingLanguage);
      setBriefingResult(result.briefing, result.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error generating briefing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-auto bg-navy-900">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-gold mb-2">Sales Insights & Daily Briefing</h2>
            <p className="text-slate-400">
              AI reads every email and note in the CRM (excluding opportunities and fund interests) and turns them into
              insights and a to-do list.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || !settings.apiKey}
            className="flex items-center gap-2 bg-accent text-navy-900 font-semibold px-5 py-2.5 rounded hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles size={18} />
            {loading ? 'Reading emails & notes...' : briefing ? 'Refresh Briefing' : 'Generate Briefing'}
          </button>
        </div>

        {!settings.apiKey && (
          <div className="p-3 bg-red-900/20 border border-red-700 rounded mb-6 text-sm text-red-300 flex items-start gap-2">
            <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
            <span>Configure your API key in Settings to generate the AI briefing. The reports below still work.</span>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-900/20 border border-red-700 rounded mb-6 text-sm text-red-300">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: AI briefing + tasks */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Summary */}
            {briefing && (
              <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-serif font-semibold text-gold flex items-center gap-2">
                    <Sparkles size={18} />
                    Today's Focus
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    {new Date(briefing.generatedAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{briefing.summary}</p>
              </div>
            )}

            {/* Insights */}
            {briefing && briefing.insights.length > 0 && (
              <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
                <h3 className="text-lg font-serif font-semibold text-gold mb-4">Insights from Emails & Notes</h3>
                <div className="space-y-3">
                  {briefing.insights.map((insight, idx) => (
                    <div key={idx} className="bg-navy-700 rounded p-3 flex gap-3">
                      {severityIcons[insight.severity]}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-200">{insight.title}</p>
                        <p className="text-sm text-slate-400 mt-1">{insight.detail}</p>
                        {insight.prospectIds.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            {insight.prospectIds.map((id) => {
                              const p = getProspectById(id);
                              return p ? (
                                <button
                                  key={id}
                                  onClick={() => onSelectProspect(id)}
                                  className="text-xs px-2 py-0.5 rounded bg-navy-600 text-accent hover:bg-navy-900 transition-colors"
                                >
                                  {p.firstName} {p.lastName}
                                </button>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Task list */}
            <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
              <h3 className="text-lg font-serif font-semibold text-gold mb-4 flex items-center gap-2">
                <CheckCircle2 size={18} />
                To-Do List
                <span className="text-xs font-sans font-normal text-slate-500">
                  ({tasks.filter((t) => !t.done).length} open)
                </span>
              </h3>

              {openTasks.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No tasks yet. Generate a briefing and the AI will propose tasks based on your emails and notes.
                </p>
              ) : (
                <div className="space-y-2">
                  {openTasks.map((task) => (
                    <div
                      key={task.id}
                      className={`rounded border p-3 flex gap-3 items-start transition-opacity ${
                        task.done ? 'border-navy-700 opacity-50' : 'border-navy-600 bg-navy-700'
                      }`}
                    >
                      <button onClick={() => toggleTask(task.id)} className="mt-0.5 text-slate-400 hover:text-gold">
                        {task.done ? <CheckCircle2 size={18} className="text-green-400" /> : <Circle size={18} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={`text-sm font-semibold ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {task.title}
                          </p>
                          <span className={`text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded border ${priorityStyles[task.priority]}`}>
                            {task.priority}
                          </span>
                          {task.suggestedTiming && (
                            <span className="text-xs text-slate-500 flex items-center gap-1">
                              <Clock size={12} />
                              {task.suggestedTiming}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{task.rationale}</p>
                        {task.prospectId && task.prospectName && (
                          <button
                            onClick={() => onSelectProspect(task.prospectId!)}
                            className="text-xs text-accent hover:text-gold mt-1"
                          >
                            → {task.prospectName}
                          </button>
                        )}
                      </div>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-slate-600 hover:text-red-400"
                        title="Remove task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column: computed reports */}
          <div className="space-y-6">
            {/* Weekly activity */}
            <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
              <h3 className="text-lg font-serif font-semibold text-gold mb-4">This Week's Activity</h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-navy-700 rounded p-3">
                  <Mail size={16} className="mx-auto text-accent mb-1" />
                  <p className="text-xl font-mono text-slate-200">{reports.activity.emails}</p>
                  <p className="text-xs text-slate-500">Emails</p>
                </div>
                <div className="bg-navy-700 rounded p-3">
                  <PhoneCall size={16} className="mx-auto text-accent mb-1" />
                  <p className="text-xl font-mono text-slate-200">{reports.activity.calls}</p>
                  <p className="text-xs text-slate-500">Calls</p>
                </div>
                <div className="bg-navy-700 rounded p-3">
                  <CalendarDays size={16} className="mx-auto text-accent mb-1" />
                  <p className="text-xl font-mono text-slate-200">{reports.activity.meetings}</p>
                  <p className="text-xs text-slate-500">Meetings</p>
                </div>
              </div>
            </div>

            {/* Pending next actions */}
            <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
              <h3 className="text-lg font-serif font-semibold text-gold mb-1">Promised Follow-Ups</h3>
              <p className="text-xs text-slate-500 mb-4">Next actions noted in your interaction log</p>
              {reports.pendingActions.length === 0 ? (
                <p className="text-sm text-slate-500">Nothing pending.</p>
              ) : (
                <div className="space-y-2">
                  {reports.pendingActions.map(({ prospect, interaction }) => (
                    <button
                      key={prospect.id}
                      onClick={() => onSelectProspect(prospect.id)}
                      className="w-full text-left bg-navy-700 rounded p-3 hover:bg-navy-600 transition-colors"
                    >
                      <p className="text-sm font-semibold text-slate-200">
                        {prospect.firstName} {prospect.lastName}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{interaction.nextAction}</p>
                      <p className="text-xs text-slate-500 font-mono mt-1">noted {interaction.date}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Stale prospects */}
            <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
              <h3 className="text-lg font-serif font-semibold text-gold mb-1">Going Quiet</h3>
              <p className="text-xs text-slate-500 mb-4">No touchpoint in {STALE_DAYS}+ days</p>
              {reports.stale.length === 0 ? (
                <p className="text-sm text-slate-500">Everyone has been contacted recently. 👌</p>
              ) : (
                <div className="space-y-2">
                  {reports.stale.map(({ prospect, days }) => (
                    <button
                      key={prospect.id}
                      onClick={() => onSelectProspect(prospect.id)}
                      className="w-full text-left bg-navy-700 rounded p-3 hover:bg-navy-600 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-200">
                          {prospect.firstName} {prospect.lastName}
                        </p>
                        <p className="text-xs text-slate-500">{prospect.company}</p>
                      </div>
                      <span className="text-xs font-mono text-amber-400">
                        {days === Infinity ? 'never' : `${days}d`}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* AI suggested views */}
            {briefing && briefing.suggestedViews.length > 0 && (
              <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
                <h3 className="text-lg font-serif font-semibold text-gold mb-4 flex items-center gap-2">
                  <Eye size={18} />
                  Suggested Routines
                </h3>
                <ul className="space-y-2">
                  {briefing.suggestedViews.map((view, idx) => (
                    <li key={idx} className="text-sm text-slate-300 flex gap-2">
                      <span className="text-gold">•</span>
                      {view}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
