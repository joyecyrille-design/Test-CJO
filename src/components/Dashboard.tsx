import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import ProspectCard from './ProspectCard';
import { JourneyStage } from '../types';

interface DashboardProps {
  onSelectProspect: (prospectId: string) => void;
}

const stageOrder: JourneyStage[] = ['discovery', 'education', 'conviction', 'decision'];
const stageTitles: Record<JourneyStage, string> = {
  discovery: 'Discovery',
  education: 'Education',
  conviction: 'Conviction',
  decision: 'Decision',
};

const stageDescriptions: Record<JourneyStage, string> = {
  discovery: 'Initial interest, low familiarity',
  education: 'Building awareness & strategy',
  conviction: 'Deepening interest, handling objections',
  decision: 'Ready to discuss terms',
};

export default function Dashboard({ onSelectProspect }: DashboardProps) {
  const { prospects, funds } = useAppContext();

  const prospectsByStage = useMemo(() => {
    const grouped: Record<JourneyStage, typeof prospects> = {
      discovery: [],
      education: [],
      conviction: [],
      decision: [],
    };

    prospects.forEach((prospect) => {
      grouped[prospect.journeyStage].push(prospect);
    });

    return grouped;
  }, [prospects]);

  const getEngagementColor = (score: number): string => {
    if (score >= 80) return 'border-green-500 bg-green-900/20';
    if (score >= 60) return 'border-amber-500 bg-amber-900/20';
    return 'border-red-500 bg-red-900/20';
  };

  return (
    <div className="h-full overflow-auto bg-navy-900">
      <div className="p-6 max-w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-serif font-bold text-gold mb-2">Pipeline Overview</h2>
          <p className="text-slate-400">
            {prospects.length} prospects across {stageOrder.length} stages
          </p>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stageOrder.map((stage) => (
            <div key={stage} className="flex flex-col">
              {/* Column Header */}
              <div className="bg-navy-700 rounded-lg p-4 mb-4 border border-navy-600">
                <h3 className="text-lg font-serif font-semibold text-gold mb-1">
                  {stageTitles[stage]}
                </h3>
                <p className="text-xs text-slate-400 mb-3">{stageDescriptions[stage]}</p>
                <div className="text-sm font-mono text-slate-300">
                  {prospectsByStage[stage].length} prospect{prospectsByStage[stage].length !== 1 ? 's' : ''}
                </div>
              </div>

              {/* Cards in Column */}
              <div className="flex-1 space-y-3 min-h-96">
                {prospectsByStage[stage].length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <p className="text-sm">No prospects</p>
                  </div>
                ) : (
                  prospectsByStage[stage].map((prospect) => (
                    <ProspectCard
                      key={prospect.id}
                      prospect={prospect}
                      onSelect={() => onSelectProspect(prospect.id)}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-green-500"></div>
            <span className="text-sm text-slate-400">On Track (80+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-amber-500"></div>
            <span className="text-sm text-slate-400">Follow Up (60-79)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded border-2 border-red-500"></div>
            <span className="text-sm text-slate-400">At Risk (&lt;60)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
