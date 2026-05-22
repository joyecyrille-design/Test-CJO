import { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Grid3x3 } from 'lucide-react';
import { InvestorType } from '../../types';
import { formatEur, weightedValue } from './reportUtils';

const TYPE_LABEL: Record<InvestorType, string> = {
  family_office: 'Family office',
  pension: 'Pension',
  endowment: 'Endowment',
  wealth_manager: 'Wealth manager',
  bank: 'Bank',
};

const TYPE_ORDER: InvestorType[] = ['family_office', 'pension', 'endowment', 'wealth_manager', 'bank'];

interface Cell {
  count: number;
  weighted: number;
}

export default function FundDemandReport() {
  const { prospects, funds, opportunities } = useAppContext();

  const { matrix, maxWeighted } = useMemo(() => {
    const m = new Map<string, Cell>();
    prospects.forEach((prospect) => {
      const opp = opportunities.find((o) => o.prospectId === prospect.id);
      const w = opp ? weightedValue(opp) : 0;
      prospect.relationshipContext.fundsOfInterest.forEach((fundId) => {
        const key = `${prospect.investorType}::${fundId}`;
        const cell = m.get(key) ?? { count: 0, weighted: 0 };
        cell.count += 1;
        cell.weighted += w;
        m.set(key, cell);
      });
    });
    let max = 1;
    m.forEach((c) => { if (c.weighted > max) max = c.weighted; });
    return { matrix: m, maxWeighted: max };
  }, [prospects, opportunities]);

  const cell = (it: InvestorType, fundId: string): Cell =>
    matrix.get(`${it}::${fundId}`) ?? { count: 0, weighted: 0 };

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Grid3x3 size={20} /> Fund Demand Heatmap
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Investor type × fund interest. Cell shade = weighted pipeline €.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-slate-400 border-b border-navy-700">
              <th className="text-left py-2 pr-3">Investor type</th>
              {funds.map((f) => (
                <th key={f.id} className="text-left py-2 pr-3">
                  <div className="text-slate-200">{f.name}</div>
                  <div className="text-xs text-slate-500 normal-case">{f.assetClass}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPE_ORDER.map((it) => (
              <tr key={it} className="border-b border-navy-700/50">
                <td className="py-2 pr-3 text-slate-200">{TYPE_LABEL[it]}</td>
                {funds.map((f) => {
                  const c = cell(it, f.id);
                  const intensity = c.weighted / maxWeighted;
                  const bg = c.count === 0
                    ? 'bg-navy-900/40'
                    : `bg-gold`;
                  return (
                    <td key={f.id} className="py-1 pr-3">
                      <div
                        className={`px-3 py-2 rounded text-xs ${bg}`}
                        style={{
                          backgroundColor: c.count === 0 ? undefined : `rgba(212, 175, 55, ${0.15 + intensity * 0.65})`,
                          color: c.count === 0 ? '#64748b' : intensity > 0.4 ? '#1a1f2e' : '#e2e8f0',
                        }}
                      >
                        {c.count === 0 ? (
                          <span>—</span>
                        ) : (
                          <>
                            <div className="font-mono">{c.count} prospect{c.count > 1 ? 's' : ''}</div>
                            <div className="font-mono">{formatEur(c.weighted)}</div>
                          </>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
