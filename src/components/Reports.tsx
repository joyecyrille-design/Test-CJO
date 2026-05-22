import { useState } from 'react';
import WeightedPipelineReport from './Reports/WeightedPipelineReport';
import StageAgingReport from './Reports/StageAgingReport';
import NextBestActionReport from './Reports/NextBestActionReport';
import OpportunityLedgerReport from './Reports/OpportunityLedgerReport';
import ObjectionHeatmapReport from './Reports/ObjectionHeatmapReport';
import LeadSourceReport from './Reports/LeadSourceReport';
import ContentEffectivenessReport from './Reports/ContentEffectivenessReport';
import ChannelPerformanceReport from './Reports/ChannelPerformanceReport';
import FundDemandReport from './Reports/FundDemandReport';

type Tab = 'action' | 'pipeline' | 'diagnostics';

const TABS: { id: Tab; label: string; description: string }[] = [
  { id: 'action', label: 'Action', description: "What to do today" },
  { id: 'pipeline', label: 'Pipeline', description: 'Where the money is, and the email evidence behind it' },
  { id: 'diagnostics', label: 'Diagnostics', description: 'What is working, what is blocking deals' },
];

export default function Reports() {
  const [tab, setTab] = useState<Tab>('action');

  return (
    <div className="h-full overflow-auto bg-navy-900">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-serif font-bold text-gold mb-2">Sales Reports</h2>
          <p className="text-slate-400">
            Opportunities derived from email exchanges. Tickets, timing and buying signals are extracted from message content — not entered manually.
          </p>
        </div>

        <div className="flex gap-1 border-b border-navy-700 mb-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-gold text-gold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
              <span className="block text-xs text-slate-500 font-normal">{t.description}</span>
            </button>
          ))}
        </div>

        {tab === 'action' && (
          <div className="space-y-6">
            <NextBestActionReport />
            <StageAgingReport />
          </div>
        )}

        {tab === 'pipeline' && (
          <div className="space-y-6">
            <WeightedPipelineReport />
            <OpportunityLedgerReport />
            <FundDemandReport />
          </div>
        )}

        {tab === 'diagnostics' && (
          <div className="space-y-6">
            <ObjectionHeatmapReport />
            <LeadSourceReport />
            <ContentEffectivenessReport />
            <ChannelPerformanceReport />
          </div>
        )}
      </div>
    </div>
  );
}
