import React, { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Zap, Mail, Phone, Calendar, FileText } from 'lucide-react';
import {
  computeUrgency,
  formatEur,
  lastEmailFor,
  weightedValue,
} from './reportUtils';
import { Opportunity, Prospect, Interaction } from '../../types';

type ActionKind = 'reply_email' | 'send_dd' | 'send_term_sheet' | 'schedule_ic_followup' | 'address_objection' | 'reach_out' | 'send_content';

interface ActionRow {
  prospectId: string;
  prospectName: string;
  company: string;
  language: string;
  channel: string;
  weighted: number;
  urgencyScore: number;
  reasons: string[];
  action: ActionKind;
  actionLabel: string;
  emailQuote?: string;
}

function decideAction(
  opp: Opportunity,
  prospect: Prospect,
  lastEmail: Interaction | undefined
): { action: ActionKind; label: string; quote?: string } {
  const ddRequested = opp.buyingSignals.find((b) => b.type === 'dd_requested');
  if (ddRequested) {
    return { action: 'send_dd', label: 'Send DD pack', quote: ddRequested.quote };
  }
  const termSheet = opp.buyingSignals.find((b) => b.type === 'term_sheet_requested');
  if (termSheet) {
    return { action: 'send_term_sheet', label: 'Send term sheet / subscription docs', quote: termSheet.quote };
  }
  if (lastEmail?.emailDirection === 'inbound' && opp.lastSubstantiveReplyAt) {
    const ageDays = (Date.now() - new Date(opp.lastSubstantiveReplyAt).getTime()) / (1000 * 60 * 60 * 24);
    if (ageDays > 2) {
      return {
        action: 'reply_email',
        label: `Reply to ${prospect.firstName}'s email`,
        quote: lastEmail.emailBody?.split('\n').find((l) => l.trim().length > 0)?.slice(0, 140),
      };
    }
  }
  if (opp.objections.length > 0) {
    const topic = opp.objections[0].topic;
    return { action: 'address_objection', label: `Address objection: ${topic}`, quote: opp.objections[0].quote };
  }
  const ic = opp.buyingSignals.find((b) => b.type === 'ic_mentioned');
  if (ic && opp.expectedCloseDate) {
    return { action: 'schedule_ic_followup', label: 'Confirm IC date & pre-meeting prep', quote: ic.quote };
  }
  if (opp.stage === 'discovery' || opp.stage === 'education') {
    return { action: 'send_content', label: 'Send next content piece' };
  }
  return { action: 'reach_out', label: `Reach out via ${prospect.contact.preferredChannel}` };
}

const ACTION_ICON: Record<ActionKind, React.ReactNode> = {
  reply_email: <Mail size={16} />,
  send_dd: <FileText size={16} />,
  send_term_sheet: <FileText size={16} />,
  schedule_ic_followup: <Calendar size={16} />,
  address_objection: <Zap size={16} />,
  reach_out: <Phone size={16} />,
  send_content: <Mail size={16} />,
};

export default function NextBestActionReport() {
  const { opportunities, prospects, interactions } = useAppContext();

  const rows: ActionRow[] = useMemo(() => {
    const built: ActionRow[] = [];
    opportunities.forEach((opp) => {
      const prospect = prospects.find((p) => p.id === opp.prospectId);
      if (!prospect) return;
      const lastEmail = lastEmailFor(opp.prospectId, interactions);
      const urgency = computeUrgency(opp, prospect, lastEmail);
      const decision = decideAction(opp, prospect, lastEmail);
      built.push({
        prospectId: opp.prospectId,
        prospectName: `${prospect.firstName} ${prospect.lastName}`,
        company: prospect.company,
        language: prospect.communicationPreferences.language.toUpperCase(),
        channel: prospect.contact.preferredChannel,
        weighted: weightedValue(opp),
        urgencyScore: urgency.score,
        reasons: urgency.reasons,
        action: decision.action,
        actionLabel: decision.label,
        emailQuote: decision.quote,
      });
    });
    return built.sort((a, b) => b.urgencyScore - a.urgencyScore);
  }, [opportunities, prospects, interactions]);

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Zap size={20} /> Next-Best-Action Queue
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Prioritised by weighted € × urgency. Each action is justified by an extracted email signal.
        </p>
      </div>

      <div className="space-y-3">
        {rows.length === 0 && (
          <div className="text-sm text-slate-500 italic">No actions queued.</div>
        )}
        {rows.map((row, idx) => (
          <div
            key={row.prospectId}
            className="bg-navy-900/50 border border-navy-700 rounded p-4 hover:border-gold/40 transition-colors"
          >
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center w-12 flex-shrink-0">
                <div className="text-2xl font-serif font-bold text-gold">#{idx + 1}</div>
                <div className="text-xs text-slate-500 font-mono">{row.urgencyScore}</div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="font-semibold text-slate-100">{row.prospectName}</div>
                    <div className="text-xs text-slate-400">
                      {row.company} · {row.language} · prefers {row.channel}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-500">Weighted</div>
                    <div className="font-mono text-gold font-semibold">{formatEur(row.weighted)}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-accent mb-2">
                  {ACTION_ICON[row.action]}
                  <span className="font-medium">{row.actionLabel}</span>
                </div>

                {row.emailQuote && (
                  <div className="text-xs text-slate-400 italic border-l-2 border-navy-600 pl-3 mb-2">
                    "{row.emailQuote.length > 200 ? row.emailQuote.slice(0, 200) + '…' : row.emailQuote}"
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {row.reasons.map((r, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-0.5 bg-navy-700 rounded text-slate-300"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
