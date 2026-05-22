import WeightedPipelineReport from './Reports/WeightedPipelineReport';
import StageAgingReport from './Reports/StageAgingReport';
import NextBestActionReport from './Reports/NextBestActionReport';

export default function Reports() {
  return (
    <div className="h-full overflow-auto bg-navy-900">
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h2 className="text-2xl font-serif font-bold text-gold mb-2">Sales Reports</h2>
          <p className="text-slate-400">
            Opportunities derived from email exchanges. Tickets, timing and buying signals are extracted from message content — not entered manually.
          </p>
        </div>

        <NextBestActionReport />
        <WeightedPipelineReport />
        <StageAgingReport />
      </div>
    </div>
  );
}
