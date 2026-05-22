import { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Compass } from 'lucide-react';
import { HowWeMet, JourneyStage } from '../../types';
import { formatEur, weightedValue } from './reportUtils';

const SOURCE_LABEL: Record<HowWeMet, string> = {
  conference: 'Conference',
  referral: 'Referral',
  cold_outreach: 'Cold outreach',
  existing_client: 'Existing client',
  other: 'Other',
};

const SOURCE_ORDER: HowWeMet[] = ['conference', 'referral', 'existing_client', 'cold_outreach', 'other'];

interface SourceRow {
  source: HowWeMet;
  count: number;
  weighted: number;
  advancedCount: number;
  avgProbability: number;
}

export default function LeadSourceReport() {
  const { opportunities, prospects } = useAppContext();

  const rows: SourceRow[] = useMemo(() => {
    const buckets = new Map<HowWeMet, { count: number; weighted: number; probSum: number; advanced: number }>();
    prospects.forEach((prospect) => {
      const opp = opportunities.find((o) => o.prospectId === prospect.id);
      const source = prospect.relationshipContext.howWeMet;
      const b = buckets.get(source) ?? { count: 0, weighted: 0, probSum: 0, advanced: 0 };
      b.count += 1;
      if (opp) {
        b.weighted += weightedValue(opp);
        b.probSum += opp.probability;
        const advancedStages: JourneyStage[] = ['conviction', 'decision'];
        if (advancedStages.includes(opp.stage)) b.advanced += 1;
      }
      buckets.set(source, b);
    });

    return SOURCE_ORDER.filter((s) => buckets.has(s)).map((source) => {
      const b = buckets.get(source)!;
      return {
        source,
        count: b.count,
        weighted: b.weighted,
        advancedCount: b.advanced,
        avgProbability: b.count > 0 ? b.probSum / b.count : 0,
      };
    });
  }, [opportunities, prospects]);

  const maxWeighted = Math.max(...rows.map((r) => r.weighted), 1);

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Compass size={20} /> Lead Source ROI
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Weighted pipeline and advance-rate by how the prospect entered the funnel.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-slate-400 border-b border-navy-700">
              <th className="text-left py-2 pr-3">Source</th>
              <th className="text-right py-2 pr-3"># Prospects</th>
              <th className="text-right py-2 pr-3">Advanced (Conv+Dec)</th>
              <th className="text-right py-2 pr-3">Advance rate</th>
              <th className="text-right py-2 pr-3">Avg probability</th>
              <th className="text-left py-2 pr-3 w-60">Weighted €</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const advanceRate = row.count > 0 ? (row.advancedCount / row.count) * 100 : 0;
              const pct = (row.weighted / maxWeighted) * 100;
              return (
                <tr key={row.source} className="border-b border-navy-700/50 hover:bg-navy-700/20">
                  <td className="py-2 pr-3 text-slate-200">{SOURCE_LABEL[row.source]}</td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.count}</td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.advancedCount}</td>
                  <td className="py-2 pr-3 text-right font-mono">
                    <span className={advanceRate >= 50 ? 'text-green-400' : advanceRate >= 25 ? 'text-amber-400' : 'text-slate-400'}>
                      {advanceRate.toFixed(0)}%
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.avgProbability.toFixed(0)}%</td>
                  <td className="py-2 pr-3">
                    <div className="h-5 bg-navy-900 rounded overflow-hidden relative">
                      <div className="h-full bg-gold/70" style={{ width: `${pct}%` }} />
                      <div className="absolute inset-0 flex items-center px-2 text-xs font-mono text-white">
                        {formatEur(row.weighted)}
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
