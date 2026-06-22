'use client';

import { useState } from 'react';
import type { ItineraryDay } from '@/types';

interface Props {
  day: ItineraryDay;
  onAddActivity: (dayNumber: number, title: string) => void;
  onRemoveActivity: (dayNumber: number, activityIndex: number) => void;
  onRegenerateDay: (dayNumber: number, instruction: string) => Promise<void>;
}

const TIME_STYLES: Record<string, string> = {
  Morning: 'bg-gold/15 text-gold',
  Afternoon: 'bg-terracotta/15 text-terracotta',
  Evening: 'bg-teal/15 text-teal',
};

export default function ItineraryDayCard({ day, onAddActivity, onRemoveActivity, onRegenerateDay }: Props) {
  const [newActivity, setNewActivity] = useState('');
  const [instruction, setInstruction] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [showRegenerate, setShowRegenerate] = useState(false);

  async function handleRegenerate() {
    if (!instruction.trim()) return;
    setRegenerating(true);
    try {
      await onRegenerateDay(day.dayNumber, instruction.trim());
      setInstruction('');
      setShowRegenerate(false);
    } finally {
      setRegenerating(false);
    }
  }

  return (
    <div className="ticket-stub rounded-2xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-mono text-xs uppercase text-ink/40">Day {day.dayNumber}</p>
          <h3 className="font-display text-xl text-teal">{day.theme || `Day ${day.dayNumber}`}</h3>
        </div>
        <button
          onClick={() => setShowRegenerate((s) => !s)}
          className="text-xs font-mono uppercase text-terracotta hover:underline shrink-0"
        >
          Regenerate day
        </button>
      </div>

      {showRegenerate && (
        <div className="mb-4 flex gap-2">
          <input
            value={instruction}
            onChange={(e) => setInstruction(e.target.value)}
            placeholder="e.g. more outdoor activities"
            className="flex-1 border border-ink/15 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-terracotta"
          />
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="bg-teal text-sand px-4 py-2 rounded-lg text-xs font-mono uppercase disabled:opacity-60"
          >
            {regenerating ? 'Working…' : 'Apply'}
          </button>
        </div>
      )}

      <ul className="space-y-3 mb-4">
        {day.activities.map((act, index) => (
          <li
            key={act._id || index}
            className="flex items-start justify-between gap-3 border-b border-ink/10 pb-3 last:border-0 last:pb-0"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${TIME_STYLES[act.timeOfDay]}`}>
                  {act.timeOfDay}
                </span>
                <span className="font-medium">{act.title}</span>
              </div>
              <p className="text-sm text-ink/60">{act.description}</p>
              {act.estimatedCostUSD > 0 && (
                <p className="text-xs font-mono text-ink/40 mt-1">${act.estimatedCostUSD}</p>
              )}
            </div>
            <button
              onClick={() => onRemoveActivity(day.dayNumber, index)}
              aria-label={`Remove ${act.title}`}
              className="text-ink/30 hover:text-red-600 transition shrink-0"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="flex gap-2">
        <input
          value={newActivity}
          onChange={(e) => setNewActivity(e.target.value)}
          placeholder="Add an activity…"
          className="flex-1 border border-ink/15 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:border-terracotta"
        />
        <button
          onClick={() => {
            if (!newActivity.trim()) return;
            onAddActivity(day.dayNumber, newActivity.trim());
            setNewActivity('');
          }}
          className="bg-ink/5 hover:bg-terracotta hover:text-sand transition px-4 py-2 rounded-lg text-xs font-mono uppercase"
        >
          Add
        </button>
      </div>
    </div>
  );
}
