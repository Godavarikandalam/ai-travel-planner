'use client';

import type { PackingItem, PackingCategory } from '@/types';

const CATEGORY_ORDER: PackingCategory[] = ['Documents', 'Clothing', 'Gear', 'Other'];

interface Props {
  items: PackingItem[];
  climateSummary: string;
  onToggle: (itemId: string) => void;
}

export default function PackingList({ items, climateSummary, onToggle }: Props) {
  if (!items?.length) return null;

  const packedCount = items.filter((i) => i.isPacked).length;

  return (
    <div className="ticket-stub rounded-2xl p-6">
      <div className="flex items-baseline justify-between mb-1">
        <h2 className="font-display text-xl text-teal">Weather-aware packing list</h2>
        <span className="font-mono text-xs text-ink/40">
          {packedCount}/{items.length} packed
        </span>
      </div>
      {climateSummary && <p className="text-sm text-ink/60 mb-5">{climateSummary}</p>}

      <div className="space-y-5">
        {CATEGORY_ORDER.map((category) => {
          const inCategory = items.filter((i) => i.category === category);
          if (!inCategory.length) return null;
          return (
            <div key={category}>
              <p className="font-mono text-[11px] uppercase text-ink/40 mb-2">{category}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {inCategory.map((item) => (
                  <label
                    key={item._id}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-ink/10 bg-white cursor-pointer hover:border-terracotta transition"
                  >
                    <input
                      type="checkbox"
                      checked={item.isPacked}
                      onChange={() => onToggle(item._id!)}
                      className="accent-terracotta h-4 w-4"
                    />
                    <span className={`text-sm ${item.isPacked ? 'line-through text-ink/40' : ''}`}>
                      {item.item}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
