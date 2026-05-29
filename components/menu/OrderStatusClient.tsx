'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle, Loader2 } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase';
import type { Order } from '@/lib/database.types';

interface Props {
  initialOrder: Order | null;
}

export default function OrderStatusClient({ initialOrder }: Props) {
  const t = useTranslations('orderStatus');
  const locale = useLocale();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(initialOrder);

  // Clear localStorage when order is done
  useEffect(() => {
    if (order?.status === 'done' && order.umbrella_id) {
      const storageKey = `seaside_order_${order.umbrella_id}`;
      localStorage.removeItem(storageKey);
    }
  }, [order?.status, order?.umbrella_id]);

  // Realtime subscription
  useEffect(() => {
    if (!order) return;

    const supabase = createBrowserClient();
    const channel = supabase
      .channel(`order-${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order?.id]);

  if (!order) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-5xl mb-4">🌊</div>
          <p className="text-lg text-gray-700">{t('notFound')}</p>
        </div>
      </div>
    );
  }

  const items = order.items as import('@/lib/database.types').OrderItem[];
  const orderedAt = new Date(order.created_at).toLocaleTimeString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="min-h-screen bg-blush">
      {/* Header */}
      <header className="bg-driftwood text-cream px-4 py-5 text-center">
        <h1 className="text-2xl font-bold tracking-wide">Sea Side</h1>
        <p className="text-cream/60 text-sm mt-1">{t('umbrella', { number: order.umbrella_number })}</p>
      </header>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Status card */}
        <div className={`rounded-2xl p-6 text-center shadow-sm
          ${order.status === 'done' ? 'bg-green-50 border border-green-200' : 'bg-cream border border-shore'}`}>
          {order.status === 'pending' ? (
            <>
              <div className="flex items-center justify-center gap-3 mb-3">
                <span className="inline-block w-3 h-3 rounded-full bg-amber-400 animate-pulse" />
                <span className="inline-block w-3 h-3 rounded-full bg-amber-400 animate-pulse [animation-delay:0.2s]" />
                <span className="inline-block w-3 h-3 rounded-full bg-amber-400 animate-pulse [animation-delay:0.4s]" />
              </div>
              <p className="text-lg font-semibold text-gray-800">{t('pending')}</p>
            </>
          ) : (
            <>
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-3" />
              <p className="text-lg font-semibold text-green-800">{t('done')}</p>
            </>
          )}
        </div>

        {/* Order details */}
        <div className="bg-cream rounded-2xl shadow-sm border border-shore p-4 space-y-3">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{order.customer_name}</span>
            <span>{t('orderedAt', { time: orderedAt })}</span>
          </div>
          <hr className="border-shore" />
          <h3 className="font-semibold text-driftwood">{t('items')}</h3>
          <ul className="space-y-2">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start justify-between gap-2 text-sm">
                <div>
                  <span className="font-medium text-gray-800">
                    {locale === 'ar' ? item.name_ar : item.name_en}
                  </span>
                  {item.milk && (
                    <span className="text-gray-400 ms-1 text-xs">
                      ({item.milk === 'full_cream' ? 'Full cream' : 'Skimmed'})
                    </span>
                  )}
                </div>
                <span className="text-gray-500 shrink-0">×{item.qty}</span>
              </li>
            ))}
          </ul>
          {order.total_amount != null && (
            <>
              <hr className="border-shore" />
              <div className="flex justify-between text-sm font-semibold text-driftwood">
                <span>Total</span>
                <span>{order.total_amount.toFixed(2)} EGP</span>
              </div>
            </>
          )}
        </div>

        {/* Order Again (shown when done) */}
        {order.status === 'done' && (
          <button
            onClick={() => router.push(`/${locale}/menu/${order.umbrella_id}`)}
            className="w-full py-3 bg-driftwood text-cream rounded-xl font-semibold
              hover:opacity-90 transition-opacity text-base"
          >
            {t('orderAgain')}
          </button>
        )}
      </div>
    </div>
  );
}
