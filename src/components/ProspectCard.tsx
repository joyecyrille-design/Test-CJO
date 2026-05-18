import React from 'react';
import { Prospect } from '../types';
import { ChevronRight } from 'lucide-react';

interface ProspectCardProps {
  prospect: Prospect;
  onSelect: () => void;
}

const getEngagementColor = (score: number): { border: string; bg: string; text: string } => {
  if (score >= 80) {
    return {
      border: 'border-green-500',
      bg: 'bg-green-900/10',
      text: 'text-green-400',
    };
  }
  if (score >= 60) {
    return {
      border: 'border-amber-500',
      bg: 'bg-amber-900/10',
      text: 'text-amber-400',
    };
  }
  return {
    border: 'border-red-500',
    bg: 'bg-red-900/10',
    text: 'text-red-400',
  };
};

const getLanguageFlag = (language: string): string => {
  const flags: Record<string, string> = {
    fr: '🇫🇷',
    en: '🇬🇧',
    de: '🇩🇪',
    it: '🇮🇹',
    es: '🇪🇸',
    other: '🌐',
  };
  return flags[language] || '🌐';
};

export default function ProspectCard({ prospect, onSelect }: ProspectCardProps) {
  const engagement = getEngagementColor(prospect.engagementScore);

  const toneLabel: Record<string, string> = {
    formal_distant: 'Formal',
    formal_warm: 'Warm',
    familiar: 'Familiar',
  };

  return (
    <button
      onClick={onSelect}
      className={`w-full p-4 rounded-lg border-2 transition-all hover:shadow-lg hover:-translate-y-1 text-left ${engagement.border} ${engagement.bg}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-slate-100 truncate">
            {prospect.firstName} {prospect.lastName}
          </h4>
          <p className="text-xs text-slate-400 truncate">{prospect.role}</p>
        </div>
        <ChevronRight size={16} className="text-slate-400 flex-shrink-0 ml-2" />
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="text-xs px-2 py-1 bg-navy-700 rounded text-slate-300">
          {getLanguageFlag(prospect.communicationPreferences.language)} {prospect.communicationPreferences.language.toUpperCase()}
        </span>
        <span className="text-xs px-2 py-1 bg-navy-700 rounded text-slate-300">
          {toneLabel[prospect.communicationPreferences.toneRegister]}
        </span>
      </div>

      {/* Company & Fund Interest */}
      <p className="text-xs text-slate-400 truncate mb-2">{prospect.company}</p>

      {/* Engagement Score */}
      <div className="flex items-center justify-between">
        <div className="flex-1 bg-navy-700 rounded-full h-1.5 mr-2">
          <div
            className={`h-full rounded-full ${engagement.text}`}
            style={{ width: `${prospect.engagementScore}%` }}
          />
        </div>
        <span className={`text-xs font-mono font-semibold ${engagement.text}`}>
          {prospect.engagementScore}
        </span>
      </div>
    </button>
  );
}
