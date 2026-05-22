import { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Sparkles } from 'lucide-react';
import { ContentType } from '../../types';

interface ContentRow {
  contentType: ContentType;
  sent: number;
  substantiveReplies: number;
  replyRate: number;
  avgReplyDays: number | null;
  examples: string[];
}

const CONTENT_LABEL: Record<ContentType, string> = {
  market_insight: 'Market insight',
  fund_update: 'Fund update',
  case_study: 'Case study',
  thought_leadership: 'Thought leadership',
  event_invitation: 'Event invitation',
};

export default function ContentEffectivenessReport() {
  const { interactions } = useAppContext();

  const rows: ContentRow[] = useMemo(() => {
    const outbound = interactions.filter(
      (i) => i.emailDirection === 'outbound' && i.contentType
    );

    const buckets = new Map<ContentType, ContentRow>();

    outbound.forEach((sent) => {
      if (!sent.contentType) return;
      const reply = interactions
        .filter(
          (r) =>
            r.prospectId === sent.prospectId &&
            r.emailDirection === 'inbound' &&
            r.isSubstantive &&
            new Date(r.date).getTime() > new Date(sent.date).getTime()
        )
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];

      const row = buckets.get(sent.contentType) ?? {
        contentType: sent.contentType,
        sent: 0,
        substantiveReplies: 0,
        replyRate: 0,
        avgReplyDays: null,
        examples: [],
      };
      row.sent += 1;
      if (sent.contentTitle && !row.examples.includes(sent.contentTitle)) {
        row.examples.push(sent.contentTitle);
      }
      if (reply) {
        row.substantiveReplies += 1;
        const days = Math.max(
          0,
          (new Date(reply.date).getTime() - new Date(sent.date).getTime()) / (1000 * 60 * 60 * 24)
        );
        const prev = row.avgReplyDays ?? 0;
        const count = row.substantiveReplies;
        row.avgReplyDays = (prev * (count - 1) + days) / count;
      }
      buckets.set(sent.contentType, row);
    });

    return Array.from(buckets.values())
      .map((r) => ({ ...r, replyRate: r.sent > 0 ? (r.substantiveReplies / r.sent) * 100 : 0 }))
      .sort((a, b) => b.replyRate - a.replyRate);
  }, [interactions]);

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Sparkles size={20} /> Content Effectiveness
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Reply rate measured as a substantive inbound email after the content was sent.
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="text-sm text-slate-500 italic">No content sent yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs uppercase text-slate-400 border-b border-navy-700">
                <th className="text-left py-2 pr-3">Content type</th>
                <th className="text-right py-2 pr-3">Sent</th>
                <th className="text-right py-2 pr-3">Substantive replies</th>
                <th className="text-right py-2 pr-3">Reply rate</th>
                <th className="text-right py-2 pr-3">Avg reply latency</th>
                <th className="text-left py-2 pr-3">Examples</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.contentType} className="border-b border-navy-700/50 hover:bg-navy-700/20">
                  <td className="py-2 pr-3 text-slate-200">{CONTENT_LABEL[row.contentType]}</td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.sent}</td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.substantiveReplies}</td>
                  <td className="py-2 pr-3 text-right font-mono">
                    <span className={row.replyRate >= 50 ? 'text-green-400' : row.replyRate >= 25 ? 'text-amber-400' : 'text-slate-400'}>
                      {row.replyRate.toFixed(0)}%
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-right font-mono text-slate-300">
                    {row.avgReplyDays == null ? '—' : `${row.avgReplyDays.toFixed(1)}d`}
                  </td>
                  <td className="py-2 pr-3 text-xs text-slate-500">{row.examples.slice(0, 2).join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
