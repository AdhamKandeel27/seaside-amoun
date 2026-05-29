'use client';

import { useTranslations, useLocale } from 'next-intl';
import type { MenuItem } from '@/lib/database.types';

interface CartEntry {
  qty: number;
  milk: 'full_cream' | 'skimmed' | null;
}

interface Props {
  item: MenuItem;
  entry: CartEntry;
  onQtyChange: (qty: number) => void;
  onMilkChange: (milk: 'full_cream' | 'skimmed') => void;
}

export default function MenuItemCard({ item, entry, onQtyChange, onMilkChange }: Props) {
  const t = useTranslations('menu');
  const locale = useLocale();

  const name = locale === 'ar' ? item.name_ar : item.name_en;
  const altName = locale === 'ar' ? item.name_en : item.name_ar;
  const isSelected = entry.qty > 0;

  return (
    <div className={`bg-cream rounded-2xl border transition-all flex flex-col gap-3 p-3.5
      ${isSelected ? 'border-driftwood shadow-md' : 'border-shore shadow-sm'}`}>

      {/* Item info */}
      <div className="flex-1">
        <p className="font-semibold text-sm text-driftwood leading-snug">{name}</p>
        <p className="text-xs text-driftwood/50 mt-0.5">{altName}</p>
        <p className="mt-1.5 text-sm font-bold text-driftwood">{item.price} EGP</p>
      </div>

      {/* Qty stepper */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onQtyChange(Math.max(0, entry.qty - 1))}
          disabled={entry.qty === 0}
          className="w-7 h-7 rounded-full border border-shore bg-blush text-driftwood font-bold text-base
            flex items-center justify-center disabled:opacity-30 hover:bg-shore transition-colors"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-5 text-center font-bold text-driftwood tabular-nums text-sm">
          {entry.qty}
        </span>
        <button
          type="button"
          onClick={() => onQtyChange(Math.min(10, entry.qty + 1))}
          disabled={entry.qty === 10}
          className="w-7 h-7 rounded-full bg-driftwood text-cream font-bold text-base
            flex items-center justify-center disabled:opacity-30 hover:opacity-90 transition-opacity"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      {/* Milk selector */}
      {item.has_milk_option && entry.qty > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-driftwood/60">{t('milkLabel')}</p>
          <div className="flex gap-1.5">
            {(['full_cream', 'skimmed'] as const).map((milk) => (
              <button
                key={milk}
                type="button"
                onClick={() => onMilkChange(milk)}
                className={`flex-1 py-1 rounded-lg text-xs font-medium border transition-colors
                  ${entry.milk === milk
                    ? 'bg-driftwood text-cream border-driftwood'
                    : 'bg-blush text-driftwood border-shore hover:border-driftwood'
                  }`}
              >
                {milk === 'full_cream' ? t('milkFullCream') : t('milkSkimmed')}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
