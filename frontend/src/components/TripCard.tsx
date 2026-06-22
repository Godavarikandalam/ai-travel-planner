import type { Trip } from '@/types';

interface Props {
  trip: Trip;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

export default function TripCard({ trip, active, onSelect, onDelete }: Props) {
  return (
    <div
      className={`relative group rounded-xl border transition cursor-pointer ${
        active ? 'border-terracotta bg-terracotta/10' : 'border-ink/10 bg-white hover:border-terracotta/50'
      }`}
      onClick={onSelect}
    >
      <div className="p-4 pr-9">
        <p className="font-display text-lg text-teal leading-tight">{trip.destination}</p>
        <p className="font-mono text-xs text-ink/50 mt-1">
          {trip.durationDays} days · {trip.budgetTier} budget
        </p>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        aria-label={`Delete trip to ${trip.destination}`}
        className="absolute top-3 right-3 text-ink/25 hover:text-red-600 transition opacity-0 group-hover:opacity-100"
      >
        ✕
      </button>
    </div>
  );
}
