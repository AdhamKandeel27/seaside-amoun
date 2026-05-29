'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Loader2 } from 'lucide-react';
import type { Order, OrderItem } from '@/lib/database.types';

interface Props {
  order: Order;
  onMarkDone: (id: string) => Promise<void>;
}

function useElapsedMinutes(createdAt: string) {
  const [minutes, setMinutes] = useState(() =>
    Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setMinutes(Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
    }, 60000);
    return () => clearInterval(interval);
  }, [createdAt]);

  return minutes;
}

export default function OrderCard({ order, onMarkDone }: Props) {
  const t = useTranslations('worker');
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const minutes = useElapsedMinutes(order.created_at);
  const isUrgent = minutes >= 10;

  const items = order.items as OrderItem[];

  async function handleDone() {
    setLoading(true);
    try {
      await onMarkDone(order.id);
    } finally {
      setLoading(false);
    }
  }

  const timeLabel =
    minutes === 0 ? t('justNow') : t('minAgo', { count: minutes });

  return (
    <div
      className={`rounded-2xl border shadow-sm p-4 space-y-3 transition-colors
        ${isUrgent ? 'bg-amber-50 border-amber-300' : 'bg-white border-gray-200'}`}
    >
      {/* Umbrella number — very prominent */}
      <div className="flex items-start justify-between gap-2">
        <p className="text-5xl font-black text-gray-900 leading-none">
          {t('umbrella', { number: order.umbrella_number })}
        </p>
        <span className="text-xs text-gray-400 shrink-0 pt-2">{timeLabel}</span>
      </div>

      {/* Customer info */}
      <div className="text-sm text-gray-700 space-y-0.5">
        <p className="font-medium">{order.customer_name}</p>
        <p className="text-gray-500">{t('phone')}: {order.customer_phone}</p>
      </div>

      {/* Items */}
      <ul className="space-y-1">
        {items.map((item, idx) => (
          <li key={idx} className="text-sm flex items-center gap-2">
            <span className="font-semibold text-gray-900 tabular-nums">×{item.qty}</span>
            <span className="text-gray-800">
              {item.name_ar} / {item.name_en}
            </span>
            {item.milk && (
              <span className="text-xs text-gray-400 bg-gray-100 rounded px-1">
                {item.milk === 'full_cream' ? 'كريمة' : 'خالي الدسم'}
              </span>
            )}
          </li>
        ))}
      </ul>

      {/* Notes */}
      {order.notes && (
        <div className="bg-amber-100 border border-amber-200 rounded-xl px-3 py-2 text-sm text-amber-900">
          <span className="font-medium">{t('notes')}: </span>
          {order.notes}
        </div>
      )}

      {/* Mark done */}
      <button
        onClick={handleDone}
        disabled={loading}
        className="w-full py-3 rounded-xl bg-teal-600 text-white font-bold text-base
          hover:bg-teal-700 active:bg-teal-800 disabled:opacity-60 transition-colors
          flex items-center justify-center gap-2"
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {t('markDone')} / Done
      </button>
    </div>
  );
}
