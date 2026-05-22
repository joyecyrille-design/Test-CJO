import { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Clock, AlertTriangle } from 'lucide-react';
import {
  STAGE_LABEL,
  STAGE_TARGET_DAYS,
  daysBetween,
  formatEur,
  weightedValue,
} from './reportUtils';

interface AgingRow {
  opportunityId: string;
  prospectId: string;
  prospectName: string;
  company: string;
  stage: string;
  daysInStage: number;
  targetDays: number;
  daysSinceReply: number | null;
  weighted: number;
  flag: 'ok' | 'watch' | 'stuck';
}

export default function StageAgingReport() {
  const { opportunities, prospects } = useAppContext();

  const rows: AgingRow[] = useMemo(() => {
    return opportunities
      .map((opp) => {
        const prospect = prospects.find((p) => p.id === opp.prospectId);
        if (!prospect) return null;
        const target = STAGE_TARGET_DAYS[opp.stage];
        const daysInStage = daysBetween(opp.stageEnteredAt);
        const daysSinceReply =
          opp.lastSubstantiveReplyAt ? daysBetween(opp.lastSubstantiveReplyAt) : null;

        let flag: AgingRow['flag'] = 'ok';
        if (daysInStage > target * 1.5 || (daysSinceReply !== null && daysSinceReply > 30)) {
          flag = 'stuck';
        } else if (daysInStage > target || (daysSinceReply !== null && daysSinceReply > 14)) {
          flag = 'watch';
        }

        return {
          opportunityId: opp.id,
          prospectId: opp.prospectId,
          prospectName: `${prospect.firstName} ${prospect.lastName}`,
          company: prospect.company,
          stage: STAGE_LABEL[opp.stage],
          daysInStage,
          targetDays: target,
          daysSinceReply,
          weighted: weightedValue(opp),
          flag,
        };
      })
      .filter((r): r is AgingRow => r !== null)
      .sort((a, b) => {
        const order = { stuck: 0, watch: 1, ok: 2 };
        if (order[a.flag] !== order[b.flag]) return order[a.flag] - order[b.flag];
        return b.weighted - a.weighted;
      });
  }, [opportunities, prospects]);

  const stuckCount = rows.filter((r) => r.flag === 'stuck').length;
  const stuckValue = rows.filter((r) => r.flag === 'stuck').reduce((s, r) => s + r.weighted, 0);

  const flagColor: Record<AgingRow['flag'], string> = {
    ok: 'text-green-400',
    watch: 'text-amber-400',
    stuck: 'text-red-400',
  };
  const flagLabel: Record<AgingRow['flag'], string> = {
    ok: 'On track',
    watch: 'Watch',
    stuck: 'Stuck',
  };

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
            <Clock size={20} /> Stage Aging & Stuck Deals
          </h3>
          <p className="text-sm text-slate-400 mt-1">
            Days in stage vs target. "Days since reply" counts only substantive inbound emails.
          </p>
        </div>
        {stuckCount > 0 && (
          <div className="text-right">
            <div className="flex items-center gap-2 text-red-400">
              <AlertTriangle size={16} />
              <span className="text-sm font-semibold">{stuckCount} stuck</span>
            </div>
            <div className="text-xs text-slate-400 font-mono">{formatEur(stuckValue)} weighted at risk</div>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-slate-400 border-b border-navy-700">
              <th className="text-left py-2 pr-3">Prospect</th>
              <th className="text-left py-2 pr-3">Stage</th>
              <th className="text-right py-2 pr-3">Days in stage</th>
              <th className="text-right py-2 pr-3">Since reply</th>
              <th className="text-right py-2 pr-3">Weighted</th>
              <th className="text-left py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.opportunityId} className="border-b border-navy-700/50 hover:bg-navy-700/20">
                <td className="py-2 pr-3">
                  <div className="text-slate-200">{row.prospectName}</div>
                  <div className="text-xs text-slate-500">{row.company}</div>
                </td>
                <td className="py-2 pr-3 text-slate-300">{row.stage}</td>
                <td className="py-2 pr-3 text-right font-mono">
                  <span className={row.daysInStage > row.targetDays ? 'text-red-400' : 'text-slate-300'}>
                    {row.daysInStage}d
                  </span>
                  <span className="text-slate-500 text-xs"> / {row.targetDays}d</span>
                </td>
                <td className="py-2 pr-3 text-right font-mono">
                  {row.daysSinceReply == null ? (
                    <span className="text-slate-500">—</span>
                  ) : (
                    <span className={row.daysSinceReply > 14 ? 'text-red-400' : 'text-slate-300'}>
                      {row.daysSinceReply}d
                    </span>
                  )}
                </td>
                <td className="py-2 pr-3 text-right font-mono text-gold">{formatEur(row.weighted)}</td>
                <td className="py-2">
                  <span className={`text-xs font-semibold ${flagColor[row.flag]}`}>● {flagLabel[row.flag]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
