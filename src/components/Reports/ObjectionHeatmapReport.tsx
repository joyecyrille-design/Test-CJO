import { useMemo, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Shield, ChevronDown, ChevronRight } from 'lucide-react';
import { formatEur, weightedValue } from './reportUtils';

interface ObjectionRow {
  topic: string;
  count: number;
  weightedAtRisk: number;
  prospects: Array<{ name: string; quote: string; weighted: number }>;
}

export default function ObjectionHeatmapReport() {
  const { opportunities, prospects } = useAppContext();
  const [open, setOpen] = useState<string | null>(null);

  const rows: ObjectionRow[] = useMemo(() => {
    const byTopic = new Map<string, ObjectionRow>();
    opportunities.forEach((opp) => {
      const prospect = prospects.find((p) => p.id === opp.prospectId);
      if (!prospect) return;
      const w = weightedValue(opp);
      const seen = new Set<string>();
      opp.objections.forEach((o) => {
        if (seen.has(o.topic)) return;
        seen.add(o.topic);
        const existing = byTopic.get(o.topic) ?? {
          topic: o.topic,
          count: 0,
          weightedAtRisk: 0,
          prospects: [],
        };
        existing.count += 1;
        existing.weightedAtRisk += w;
        existing.prospects.push({
          name: `${prospect.firstName} ${prospect.lastName}`,
          quote: o.quote,
          weighted: w,
        });
        byTopic.set(o.topic, existing);
      });
    });
    return Array.from(byTopic.values()).sort((a, b) => b.weightedAtRisk - a.weightedAtRisk);
  }, [opportunities, prospects]);

  const maxValue = Math.max(...rows.map((r) => r.weightedAtRisk), 1);

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Shield size={20} /> Objection Heatmap
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Objections extracted from prospect replies. Use this to prioritise FAQ, collateral and product clarifications.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="text-sm text-slate-500 italic">No objections detected.</div>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => {
            const pct = (row.weightedAtRisk / maxValue) * 100;
            const isOpen = open === row.topic;
            return (
              <div key={row.topic} className="bg-navy-900/50 border border-navy-700 rounded">
                <button
                  onClick={() => setOpen(isOpen ? null : row.topic)}
                  className="w-full p-3 flex items-center gap-3 text-left hover:bg-navy-700/30"
                >
                  {isOpen ? <ChevronDown size={16} className="text-slate-400" /> : <ChevronRight size={16} className="text-slate-400" />}
                  <div className="w-40 text-sm font-medium text-slate-200">{row.topic}</div>
                  <div className="flex-1 h-5 bg-navy-900 rounded overflow-hidden relative">
                    <div className="h-full bg-red-500/70" style={{ width: `${pct}%` }} />
                    <div className="absolute inset-0 flex items-center px-2 text-xs font-mono text-white">
                      {row.count} prospect{row.count > 1 ? 's' : ''} · {formatEur(row.weightedAtRisk)} at risk
                    </div>
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-navy-700 p-3 space-y-2">
                    {row.prospects.map((p, i) => (
                      <div key={i} className="text-sm flex items-start gap-3 py-1">
                        <div className="w-40 text-slate-300">{p.name}</div>
                        <div className="flex-1 text-slate-400 italic">"{p.quote}"</div>
                        <div className="w-20 text-right font-mono text-xs text-gold">{formatEur(p.weighted)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
