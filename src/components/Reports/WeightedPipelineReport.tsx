import { useMemo, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { JourneyStage } from '../../types';
import { STAGE_LABEL, STAGE_ORDER, formatEur, weightedValue } from './reportUtils';
import { TrendingUp, ChevronDown, ChevronRight } from 'lucide-react';

const STAGE_COLOR: Record<JourneyStage, string> = {
  discovery: 'bg-slate-500',
  education: 'bg-blue-500',
  conviction: 'bg-amber-500',
  decision: 'bg-green-500',
};

export default function WeightedPipelineReport() {
  const { opportunities, prospects } = useAppContext();
  const [expanded, setExpanded] = useState<JourneyStage | null>(null);

  const byStage = useMemo(() => {
    const out: Record<JourneyStage, { weighted: number; unweighted: number; count: number; items: typeof opportunities }> = {
      discovery: { weighted: 0, unweighted: 0, count: 0, items: [] },
      education: { weighted: 0, unweighted: 0, count: 0, items: [] },
      conviction: { weighted: 0, unweighted: 0, count: 0, items: [] },
      decision: { weighted: 0, unweighted: 0, count: 0, items: [] },
    };
    opportunities.forEach((opp) => {
      const w = weightedValue(opp);
      out[opp.stage].weighted += w;
      out[opp.stage].unweighted += opp.estimatedValueEur ?? 0;
      out[opp.stage].count += 1;
      out[opp.stage].items.push(opp);
    });
    return out;
  }, [opportunities]);

  const totalWeighted = STAGE_ORDER.reduce((s, st) => s + byStage[st].weighted, 0);
  const totalUnweighted = STAGE_ORDER.reduce((s, st) => s + byStage[st].unweighted, 0);
  const maxWeighted = Math.max(...STAGE_ORDER.map((st) => byStage[st].weighted), 1);

  const prospectName = (id: string) => {
    const p = prospects.find((x) => x.id === id);
    return p ? `${p.firstName} ${p.lastName}` : id;
  };

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
            <TrendingUp size={20} /> Weighted Pipeline (€ AUM at stake)
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Ticket × stage probability, derived from email-extracted signals.
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400">Weighted total</div>
          <div className="text-2xl font-mono font-bold text-gold">{formatEur(totalWeighted)}</div>
          <div className="text-xs text-slate-500">Unweighted {formatEur(totalUnweighted)}</div>
        </div>
      </div>

      <div className="space-y-3">
        {STAGE_ORDER.map((stage) => {
          const row = byStage[stage];
          const pct = (row.weighted / maxWeighted) * 100;
          const isOpen = expanded === stage;
          return (
            <div key={stage} className="bg-navy-900/50 rounded border border-navy-700">
              <button
                onClick={() => setExpanded(isOpen ? null : stage)}
                className="w-full p-3 text-left flex items-center gap-3 hover:bg-navy-700/30"
              >
                {isOpen ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                <div className="w-28 text-sm font-medium text-slate-200">{STAGE_LABEL[stage]}</div>
                <div className="flex-1 h-6 bg-navy-900 rounded overflow-hidden relative">
                  <div className={`h-full ${STAGE_COLOR[stage]} transition-all`} style={{ width: `${pct}%` }} />
                  <div className="absolute inset-0 flex items-center px-3 text-xs font-mono text-white">
                    {row.count} opp · {formatEur(row.weighted)}
                  </div>
                </div>
                <div className="w-24 text-right text-xs text-slate-400 font-mono">
                  {formatEur(row.unweighted)} gross
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-navy-700 p-3 space-y-2">
                  {row.items.length === 0 ? (
                    <div className="text-sm text-slate-500 italic">No opportunities in this stage.</div>
                  ) : (
                    row.items
                      .sort((a, b) => weightedValue(b) - weightedValue(a))
                      .map((opp) => (
                        <div key={opp.id} className="flex items-center text-sm py-1.5 border-b border-navy-700/50 last:border-0">
                          <div className="flex-1 text-slate-200">{prospectName(opp.prospectId)}</div>
                          <div className="w-28 text-right text-slate-400 font-mono text-xs">
                            {opp.estimatedValueRaw ?? '— ticket'}
                          </div>
                          <div className="w-16 text-right text-slate-400 font-mono text-xs">
                            {opp.probability}%
                          </div>
                          <div className="w-24 text-right font-mono text-gold">
                            {formatEur(weightedValue(opp))}
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
