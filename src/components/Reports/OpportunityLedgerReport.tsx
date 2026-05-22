import { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { FileSearch, ChevronDown, ChevronRight } from 'lucide-react';
import { Opportunity } from '../../types';
import { formatEur, weightedValue, daysBetween } from './reportUtils';

const BUYING_LABEL: Record<string, string> = {
  dd_requested: 'DD requested',
  term_sheet_requested: 'Term sheet requested',
  legal_involved: 'Legal involved',
  ic_mentioned: 'IC mentioned',
  subscription_intent: 'Subscription intent',
  meeting_requested: 'Meeting requested',
  reference_check: 'Reference check',
};

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color = value > 0.8 ? 'bg-green-500' : value > 0.5 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-10 h-1 bg-navy-700 rounded">
        <div className={`${color} h-full rounded`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-slate-500 font-mono">{pct}</span>
    </div>
  );
}

function OpportunityRow({ opp, prospectName, company }: { opp: Opportunity; prospectName: string; company: string }) {
  const [open, setOpen] = useState(false);
  const interactionId = (id: string) => id.replace('int-', '#');

  return (
    <div className="bg-navy-900/50 border border-navy-700 rounded">
      <button
        onClick={() => setOpen(!open)}
        className="w-full p-3 flex items-center gap-3 text-left hover:bg-navy-700/30"
      >
        {open ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
        <div className="flex-1">
          <div className="text-slate-100 font-medium">{prospectName}</div>
          <div className="text-xs text-slate-500">{company} · {opp.stage}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">Ticket</div>
          <div className="text-sm font-mono text-slate-200">{opp.estimatedValueRaw ?? '—'}</div>
        </div>
        <div className="text-right w-20">
          <div className="text-xs text-slate-400">Probability</div>
          <div className="text-sm font-mono text-slate-200">{opp.probability}%</div>
        </div>
        <div className="text-right w-24">
          <div className="text-xs text-slate-400">Weighted</div>
          <div className="text-sm font-mono text-gold font-semibold">{formatEur(weightedValue(opp))}</div>
        </div>
      </button>

      {open && (
        <div className="border-t border-navy-700 p-4 space-y-4">
          {opp.ticketSignals.length > 0 && (
            <div>
              <h5 className="text-xs uppercase text-slate-400 mb-2">Ticket evidence</h5>
              <div className="space-y-1.5">
                {opp.ticketSignals.map((t, i) => (
                  <div key={i} className="text-sm flex items-start gap-3 py-1 border-l-2 border-gold/40 pl-3">
                    <div className="flex-1 text-slate-300 italic">"{t.quote}"</div>
                    <div className="text-xs font-mono text-slate-500 whitespace-nowrap">
                      {formatEur(t.valueEur)} · {interactionId(t.sourceInteractionId)} · {t.extractedAt}
                    </div>
                    <ConfidenceBar value={t.confidence} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {opp.timingSignals.length > 0 && (
            <div>
              <h5 className="text-xs uppercase text-slate-400 mb-2">Timing evidence</h5>
              <div className="space-y-1.5">
                {opp.timingSignals.map((t, i) => (
                  <div key={i} className="text-sm flex items-start gap-3 py-1 border-l-2 border-blue-500/40 pl-3">
                    <div className="flex-1 text-slate-300 italic">"{t.quote}"</div>
                    <div className="text-xs font-mono text-slate-500 whitespace-nowrap">
                      {t.raw} → {t.expectedCloseDate}
                    </div>
                    <ConfidenceBar value={t.confidence} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {opp.buyingSignals.length > 0 && (
            <div>
              <h5 className="text-xs uppercase text-slate-400 mb-2">Buying signals</h5>
              <div className="space-y-1.5">
                {opp.buyingSignals.map((b, i) => (
                  <div key={i} className="text-sm flex items-start gap-3 py-1 border-l-2 border-green-500/40 pl-3">
                    <div className="flex-1 text-slate-300 italic">"{b.quote}"</div>
                    <div className="text-xs font-mono text-green-400 whitespace-nowrap">
                      {BUYING_LABEL[b.type] ?? b.type}
                    </div>
                    <ConfidenceBar value={b.confidence} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {opp.objections.length > 0 && (
            <div>
              <h5 className="text-xs uppercase text-slate-400 mb-2">Open objections</h5>
              <div className="space-y-1.5">
                {opp.objections.map((o, i) => (
                  <div key={i} className="text-sm flex items-start gap-3 py-1 border-l-2 border-red-500/40 pl-3">
                    <div className="flex-1 text-slate-300 italic">"{o.quote}"</div>
                    <div className="text-xs font-mono text-red-400 whitespace-nowrap">{o.topic}</div>
                    <ConfidenceBar value={o.confidence} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {opp.stakeholders.length > 0 && (
            <div>
              <h5 className="text-xs uppercase text-slate-400 mb-2">Stakeholders</h5>
              <div className="flex flex-wrap gap-1.5">
                {opp.stakeholders.map((s, i) => (
                  <span key={i} className="text-xs px-2 py-0.5 bg-navy-700 rounded text-slate-300">{s}</span>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-slate-500 pt-2 border-t border-navy-700">
            Stage entered {daysBetween(opp.stageEnteredAt)}d ago · Last update {opp.lastUpdatedAt.slice(0, 10)}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OpportunityLedgerReport() {
  const { opportunities, prospects } = useAppContext();
  const rows = [...opportunities].sort((a, b) => weightedValue(b) - weightedValue(a));

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <FileSearch size={20} /> Opportunity Confidence Ledger
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Every ticket, date and signal traced back to the email quote that produced it. Click a row to audit.
        </p>
      </div>

      <div className="space-y-2">
        {rows.map((opp) => {
          const p = prospects.find((x) => x.id === opp.prospectId);
          return (
            <OpportunityRow
              key={opp.id}
              opp={opp}
              prospectName={p ? `${p.firstName} ${p.lastName}` : opp.prospectId}
              company={p?.company ?? ''}
            />
          );
        })}
      </div>
    </div>
  );
}
