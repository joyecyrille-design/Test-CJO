import { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Radio } from 'lucide-react';
import { ContactChannel } from '../../types';
import { formatEur, weightedValue } from './reportUtils';

const CHANNEL_LABEL: Record<ContactChannel, string> = {
  email: 'Email',
  phone: 'Phone',
  linkedin: 'LinkedIn',
  whatsapp: 'WhatsApp',
};

interface ChannelRow {
  channel: ContactChannel;
  prospects: number;
  outboundEmails: number;
  inboundReplies: number;
  replyRate: number;
  avgLatencyDays: number | null;
  weightedPipeline: number;
}

export default function ChannelPerformanceReport() {
  const { prospects, interactions, opportunities } = useAppContext();

  const rows: ChannelRow[] = useMemo(() => {
    const buckets = new Map<ContactChannel, ChannelRow>();

    prospects.forEach((prospect) => {
      const channel = prospect.contact.preferredChannel;
      const row = buckets.get(channel) ?? {
        channel,
        prospects: 0,
        outboundEmails: 0,
        inboundReplies: 0,
        replyRate: 0,
        avgLatencyDays: null,
        weightedPipeline: 0,
      };
      row.prospects += 1;
      const opp = opportunities.find((o) => o.prospectId === prospect.id);
      if (opp) row.weightedPipeline += weightedValue(opp);

      const sent = interactions
        .filter((i) => i.prospectId === prospect.id && i.emailDirection === 'outbound')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      const replies = interactions
        .filter((i) => i.prospectId === prospect.id && i.emailDirection === 'inbound' && i.isSubstantive)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      row.outboundEmails += sent.length;

      let latencySum = 0;
      let latencyCount = 0;
      sent.forEach((s) => {
        const reply = replies.find((r) => new Date(r.date).getTime() > new Date(s.date).getTime());
        if (reply) {
          row.inboundReplies += 1;
          latencySum += (new Date(reply.date).getTime() - new Date(s.date).getTime()) / (1000 * 60 * 60 * 24);
          latencyCount += 1;
        }
      });

      if (latencyCount > 0) {
        row.avgLatencyDays = (row.avgLatencyDays ?? 0) + latencySum / latencyCount;
      }

      buckets.set(channel, row);
    });

    return Array.from(buckets.values())
      .map((r) => ({
        ...r,
        replyRate: r.outboundEmails > 0 ? (r.inboundReplies / r.outboundEmails) * 100 : 0,
      }))
      .sort((a, b) => b.replyRate - a.replyRate);
  }, [prospects, interactions, opportunities]);

  return (
    <div className="bg-navy-800 rounded-lg p-6 border border-navy-600">
      <div className="mb-6">
        <h3 className="text-xl font-serif font-bold text-gold flex items-center gap-2">
          <Radio size={20} /> Channel & Cadence Performance
        </h3>
        <p className="text-sm text-slate-400 mt-1">
          Reply rate and latency by each prospect's preferred channel.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-slate-400 border-b border-navy-700">
              <th className="text-left py-2 pr-3">Channel</th>
              <th className="text-right py-2 pr-3">Prospects</th>
              <th className="text-right py-2 pr-3">Outbound</th>
              <th className="text-right py-2 pr-3">Replies</th>
              <th className="text-right py-2 pr-3">Reply rate</th>
              <th className="text-right py-2 pr-3">Avg latency</th>
              <th className="text-right py-2 pr-3">Weighted €</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.channel} className="border-b border-navy-700/50 hover:bg-navy-700/20">
                <td className="py-2 pr-3 text-slate-200">{CHANNEL_LABEL[row.channel]}</td>
                <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.prospects}</td>
                <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.outboundEmails}</td>
                <td className="py-2 pr-3 text-right font-mono text-slate-300">{row.inboundReplies}</td>
                <td className="py-2 pr-3 text-right font-mono">
                  <span className={row.replyRate >= 50 ? 'text-green-400' : row.replyRate >= 25 ? 'text-amber-400' : 'text-slate-400'}>
                    {row.replyRate.toFixed(0)}%
                  </span>
                </td>
                <td className="py-2 pr-3 text-right font-mono text-slate-300">
                  {row.avgLatencyDays == null ? '—' : `${row.avgLatencyDays.toFixed(1)}d`}
                </td>
                <td className="py-2 pr-3 text-right font-mono text-gold">{formatEur(row.weightedPipeline)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
