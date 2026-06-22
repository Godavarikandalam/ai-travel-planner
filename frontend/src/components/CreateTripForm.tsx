'use client';

import { useState } from 'react';
import type { BudgetTier, CreateTripInput } from '@/types';

const INTEREST_OPTIONS = ['Food', 'Culture', 'Adventure', 'Shopping', 'Nature', 'Nightlife', 'Relaxation'];
const BUDGET_TIERS: BudgetTier[] = ['Low', 'Medium', 'High'];

interface Props {
  onSubmit: (input: CreateTripInput) => Promise<void>;
  submitting: boolean;
}

export default function CreateTripForm({ onSubmit, submitting }: Props) {
  const [destination, setDestination] = useState('');
  const [durationDays, setDurationDays] = useState(5);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('Medium');
  const [interests, setInterests] = useState<string[]>([]);
  const [error, setError] = useState('');

  function toggleInterest(interest: string) {
    setInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!destination.trim()) {
      setError('Tell us where you\u2019re headed.');
      return;
    }
    try {
      await onSubmit({ destination: destination.trim(), durationDays, budgetTier, interests });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate the trip. Try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="ticket-stub rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="font-display text-2xl text-teal">Plan a new trip</h2>
        <p className="text-ink/60 text-sm">The agent generates a full itinerary in one pass.</p>
      </div>

      <div>
        <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="destination">
          Destination
        </label>
        <input
          id="destination"
          type="text"
          placeholder="e.g. Lisbon, Portugal"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="days">
            Number of days
          </label>
          <input
            id="days"
            type="number"
            min={1}
            max={30}
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value))}
            className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
          />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase text-ink/50 mb-1" htmlFor="budget">
            Budget
          </label>
          <select
            id="budget"
            value={budgetTier}
            onChange={(e) => setBudgetTier(e.target.value as BudgetTier)}
            className="w-full border border-ink/15 rounded-lg px-3 py-2.5 bg-white focus:outline-none focus:border-terracotta"
          >
            {BUDGET_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono uppercase text-ink/50 mb-2">Interests</label>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((interest) => {
            const active = interests.includes(interest);
            return (
              <button
                type="button"
                key={interest}
                onClick={() => toggleInterest(interest)}
                aria-pressed={active}
                className={`px-3.5 py-1.5 rounded-full text-sm border transition ${
                  active
                    ? 'bg-terracotta text-sand border-terracotta'
                    : 'bg-white text-ink/70 border-ink/15 hover:border-terracotta'
                }`}
              >
                {interest}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-teal text-sand py-3 rounded-full font-mono text-sm uppercase tracking-wider hover:bg-terracotta transition disabled:opacity-60"
      >
        {submitting ? 'Generating itinerary…' : 'Generate itinerary'}
      </button>
    </form>
  );
}
