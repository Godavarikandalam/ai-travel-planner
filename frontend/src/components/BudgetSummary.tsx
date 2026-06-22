import type { EstimatedBudget } from '@/types';

const ROWS: { key: keyof Omit<EstimatedBudget, 'total'>; label: string }[] = [
  { key: 'transport', label: 'Transport' },
  { key: 'accommodation', label: 'Accommodation' },
  { key: 'food', label: 'Food' },
  { key: 'activities', label: 'Activities' },
];

export default function BudgetSummary({ budget }: { budget: EstimatedBudget }) {
  return (
    <div className="ticket-stub rounded-2xl p-6">
      <h2 className="font-display text-xl text-teal mb-4">Estimated budget</h2>
      <div className="space-y-2 font-mono text-sm">
        {ROWS.map((row) => (
          <div key={row.key} className="flex justify-between">
            <span className="text-ink/60">{row.label}</span>
            <span>${budget[row.key]?.toLocaleString() ?? 0}</span>
          </div>
        ))}
        <div className="flex justify-between pt-3 border-t border-ink/10 font-medium text-teal text-base">
          <span>Total</span>
          <span>${budget.total?.toLocaleString() ?? 0}</span>
        </div>
      </div>
    </div>
  );
}
