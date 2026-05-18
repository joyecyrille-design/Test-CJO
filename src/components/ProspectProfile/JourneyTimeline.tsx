import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { Mail, Phone, Calendar, Share2 } from 'lucide-react';

interface JourneyTimelineProps {
  prospectId: string;
}

const getInteractionIcon = (type: string) => {
  const icons: Record<string, React.ReactNode> = {
    email_sent: <Mail size={16} />,
    call_made: <Phone size={16} />,
    meeting_held: <Calendar size={16} />,
    content_shared: <Share2 size={16} />,
    event_attended: <Calendar size={16} />,
  };
  return icons[type] || <Mail size={16} />;
};

const getInteractionLabel = (type: string): string => {
  const labels: Record<string, string> = {
    email_sent: 'Email Sent',
    call_made: 'Call Made',
    meeting_held: 'Meeting',
    content_shared: 'Content Shared',
    event_attended: 'Event Attended',
  };
  return labels[type] || type;
};

export default function JourneyTimeline({ prospectId }: JourneyTimelineProps) {
  const { getProspectInteractions } = useAppContext();
  const interactions = getProspectInteractions(prospectId);

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
      <h2 className="text-lg font-serif font-semibold text-gold mb-4">Journey Timeline</h2>

      {interactions.length === 0 ? (
        <p className="text-slate-500">No interactions yet</p>
      ) : (
        <div className="space-y-4">
          {interactions.slice(0, 8).map((interaction, index) => (
            <div key={interaction.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-navy-700 border border-gold flex items-center justify-center text-gold">
                  {getInteractionIcon(interaction.type)}
                </div>
                {index < interactions.length - 1 && <div className="w-0.5 h-12 bg-navy-600 mt-2" />}
              </div>

              <div className="flex-1 pb-4">
                <div className="flex items-baseline justify-between mb-1">
                  <span className="font-semibold text-slate-300">
                    {getInteractionLabel(interaction.type)}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(interaction.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                {interaction.contentTitle && (
                  <p className="text-sm text-accent mb-1">{interaction.contentTitle}</p>
                )}

                {interaction.outcome && <p className="text-sm text-slate-400">{interaction.outcome}</p>}

                {interaction.nextAction && (
                  <p className="text-xs text-slate-500 mt-2">→ {interaction.nextAction}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {interactions.length > 8 && (
        <p className="text-sm text-slate-500 mt-4">
          +{interactions.length - 8} more interaction{interactions.length - 8 !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
