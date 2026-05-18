import React from 'react';
import { Prospect } from '../../types';
import { useAppContext } from '../../context/AppContext';

interface RelationshipContextProps {
  prospect: Prospect;
}

const getHowWeMetLabel = (how: string): string => {
  const labels: Record<string, string> = {
    conference: 'Conference',
    referral: 'Referral',
    cold_outreach: 'Cold Outreach',
    existing_client: 'Existing Client',
    other: 'Other',
  };
  return labels[how] || how;
};

export default function RelationshipContext({ prospect }: RelationshipContextProps) {
  const { funds } = useAppContext();
  const context = prospect.relationshipContext;

  const fundNames = context.fundsOfInterest
    .map((fundId) => funds.find((f) => f.id === fundId)?.name || 'Unknown Fund')
    .join(', ');

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
      <h2 className="text-lg font-serif font-semibold text-gold mb-4">Relationship Context</h2>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">How We Met</p>
            <p className="text-slate-300">{getHowWeMetLabel(context.howWeMet)}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Relationship Warmth</p>
            <p className="text-slate-300 capitalize">{context.relationshipWarmth}</p>
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Risk Profile</p>
          <p className="text-slate-300 capitalize">{context.riskProfile}</p>
        </div>

        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Funds of Interest</p>
          <div className="flex flex-wrap gap-2">
            {context.fundsOfInterest.length > 0 ? (
              context.fundsOfInterest.map((fundId) => {
                const fund = funds.find((f) => f.id === fundId);
                return fund ? (
                  <span key={fundId} className="px-3 py-1 bg-navy-700 rounded text-sm text-slate-300">
                    {fund.name}
                  </span>
                ) : null;
              })
            ) : (
              <span className="text-slate-500 text-sm">No funds selected</span>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-navy-600">
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Notes</p>
          <p className="text-slate-300 text-sm whitespace-pre-wrap">{context.notes || 'No notes'}</p>
        </div>
      </div>
    </div>
  );
}
