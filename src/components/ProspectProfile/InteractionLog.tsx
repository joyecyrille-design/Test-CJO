import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { Plus, X } from 'lucide-react';
import { Interaction, InteractionType } from '../../types';

interface InteractionLogProps {
  prospectId: string;
}

const interactionTypes: { value: InteractionType; label: string }[] = [
  { value: 'email_sent', label: 'Email Sent' },
  { value: 'call_made', label: 'Call Made' },
  { value: 'meeting_held', label: 'Meeting Held' },
  { value: 'content_shared', label: 'Content Shared' },
  { value: 'event_attended', label: 'Event Attended' },
];

export default function InteractionLog({ prospectId }: InteractionLogProps) {
  const { addInteraction } = useAppContext();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'email_sent' as InteractionType,
    date: new Date().toISOString().split('T')[0],
    outcome: '',
    nextAction: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const interaction: Interaction = {
      id: `int-${Date.now()}`,
      prospectId,
      type: formData.type,
      date: formData.date,
      outcome: formData.outcome || undefined,
      nextAction: formData.nextAction || undefined,
    };

    addInteraction(interaction);

    setFormData({
      type: 'email_sent',
      date: new Date().toISOString().split('T')[0],
      outcome: '',
      nextAction: '',
    });
    setShowForm(false);
  };

  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-serif font-semibold text-gold">Add Interaction</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="p-2 hover:bg-navy-700 rounded transition-colors"
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 uppercase tracking-wide mb-2">
              Interaction Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as InteractionType })}
              className="w-full bg-navy-700 border border-navy-600 rounded px-3 py-2 text-slate-300"
            >
              {interactionTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 uppercase tracking-wide mb-2">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full bg-navy-700 border border-navy-600 rounded px-3 py-2 text-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 uppercase tracking-wide mb-2">Outcome</label>
            <textarea
              value={formData.outcome}
              onChange={(e) => setFormData({ ...formData, outcome: e.target.value })}
              placeholder="What happened? (optional)"
              className="w-full bg-navy-700 border border-navy-600 rounded px-3 py-2 text-slate-300 text-sm h-20 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 uppercase tracking-wide mb-2">
              Next Action
            </label>
            <textarea
              value={formData.nextAction}
              onChange={(e) => setFormData({ ...formData, nextAction: e.target.value })}
              placeholder="What's next? (optional)"
              className="w-full bg-navy-700 border border-navy-600 rounded px-3 py-2 text-slate-300 text-sm h-16 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-gold text-navy-900 font-semibold py-2 rounded hover:bg-accent transition-colors"
          >
            Log Interaction
          </button>
        </form>
      )}
    </div>
  );
}
