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

  return (
    <div className={`bg-white rounded-2xl shadow-sm border border-sand-100 p-4 flex flex-col gap-3 transition-all
      ${entry.qty > 0 ? 'border-teal-400 shadow-md' : ''}`}>
      <div>
        <p className="font-semibold text-base text-gray-900">{name}</p>
        <p className="text-sm text-gray-400">{altName}</p>
        <p className="mt-1 text-sm font-medium text-teal-700">{item.price.toFixed(2)} EGP</p>
      </div>

      {/* Qty stepper */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onQtyChange(Math.max(0, entry.qty - 1))}
          disabled={entry.qty === 0}
          className="w-8 h-8 rounded-full bg-sand-100 text-gray-700 font-bold text-lg
            flex items-center justify-center disabled:opacity-30 hover:bg-sand-200 transition-colors"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="w-6 text-center font-semibold text-gray-900 tabular-nums">
          {entry.qty}
        </span>
        <button
          type="button"
          onClick={() => onQtyChange(Math.min(10, entry.qty + 1))}
          disabled={entry.qty === 10}
          className="w-8 h-8 rounded-full bg-teal-600 text-white font-bold text-lg
            flex items-center justify-center disabled:opacity-30 hover:bg-teal-700 transition-colors"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      {/* Milk selector */}
      {item.has_milk_option && entry.qty > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-gray-500">{t('milkLabel')}</p>
          <div className="flex gap-2">
            {(['full_cream', 'skimmed'] as const).map((milk) => (
              <button
                key={milk}
                type="button"
                onClick={() => onMilkChange(milk)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors
                  ${entry.milk === milk
                    ? 'bg-teal-600 text-white border-teal-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-teal-400'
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
