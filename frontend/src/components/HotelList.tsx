import type { Hotel } from '@/types';

export default function HotelList({ hotels }: { hotels: Hotel[] }) {
  if (!hotels?.length) return null;

  return (
    <div className="ticket-stub rounded-2xl p-6">
      <h2 className="font-display text-xl text-teal mb-4">Recommended hotels</h2>
      <div className="space-y-4">
        {hotels.map((hotel) => (
          <div key={hotel.name} className="flex justify-between items-start border-b border-ink/10 pb-3 last:border-0 last:pb-0">
            <div>
              <p className="font-medium">{hotel.name}</p>
              <p className="text-xs text-ink/50">{hotel.tier}{hotel.rating ? ` · ${hotel.rating}` : ''}</p>
              {hotel.notes && <p className="text-xs text-ink/40 mt-1">{hotel.notes}</p>}
            </div>
            <p className="font-mono text-sm text-terracotta shrink-0">${hotel.estimatedCostNightUSD}/night</p>
          </div>
        ))}
      </div>
    </div>
  );
}
