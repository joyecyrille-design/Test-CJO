import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { ArrowLeft, Mail, Phone, Linkedin, MapPin } from 'lucide-react';
import ContactInfo from './ProspectProfile/ContactInfo';
import CommunicationPreferences from './ProspectProfile/CommunicationPreferences';
import RelationshipContext from './ProspectProfile/RelationshipContext';
import InteractionLog from './ProspectProfile/InteractionLog';
import JourneyTimeline from './ProspectProfile/JourneyTimeline';
import AIRecommendations from './ProspectProfile/AIRecommendations';

interface ProspectProfileProps {
  prospectId: string;
  onBack: () => void;
}

export default function ProspectProfile({ prospectId, onBack }: ProspectProfileProps) {
  const { getProspectById } = useAppContext();
  const prospect = getProspectById(prospectId);

  if (!prospect) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-slate-400">Prospect not found</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-navy-900">
      {/* Back Button */}
      <div className="sticky top-0 bg-navy-800 border-b border-navy-600 px-6 py-4 shadow">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-accent hover:text-gold transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Pipeline</span>
        </button>
      </div>

      {/* Profile Header */}
      <div className="bg-gradient-to-r from-navy-800 to-navy-700 border-b border-navy-600 px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-4xl font-serif font-bold text-gold mb-2">
                {prospect.firstName} {prospect.lastName}
              </h1>
              <p className="text-lg text-slate-300">{prospect.role}</p>
              <p className="text-slate-400">{prospect.company}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-slate-400 mb-2">AUM Managed</div>
              <div className="text-2xl font-mono font-semibold text-gold">{prospect.aumManaged}</div>
              <div className="text-xs text-slate-500 mt-2 capitalize">
                {prospect.investorType.replace('_', ' ')}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-navy-600">
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Journey Stage</div>
              <div className="text-lg font-semibold text-accent capitalize">{prospect.journeyStage}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Engagement</div>
              <div className="text-lg font-semibold text-gold">{prospect.engagementScore}/100</div>
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">Relationship</div>
              <div className="text-lg font-semibold text-slate-300 capitalize">
                {prospect.relationshipContext.relationshipWarmth}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400 uppercase tracking-wide mb-1">In CRM Since</div>
              <div className="text-lg font-semibold text-slate-300">
                {new Date(prospect.entryDate).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="p-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <ContactInfo prospect={prospect} />
            <CommunicationPreferences prospect={prospect} />
            <RelationshipContext prospect={prospect} />
            <JourneyTimeline prospectId={prospectId} />
            <InteractionLog prospectId={prospectId} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <AIRecommendations prospectId={prospectId} />
          </div>
        </div>
      </div>
    </div>
  );
}
