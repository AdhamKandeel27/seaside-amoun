'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase';
import type { MenuItem, Umbrella, OrderItem } from '@/lib/database.types';
import MenuItemCard from './MenuItemCard';
import LanguageToggle from '@/components/shared/LanguageToggle';

interface CartEntry {
  qty: number;
  milk: 'full_cream' | 'skimmed' | null;
}

interface Props {
  umbrella: Umbrella;
  menuItems: MenuItem[];
}

export default function MenuClient({ umbrella, menuItems }: Props) {
  const t = useTranslations('menu');
  const locale = useLocale();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [existingOrderId, setExistingOrderId] = useState<string | null>(null);

  const storageKey = `seaside_order_${umbrella.id}`;

  useEffect(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored) setExistingOrderId(stored);
  }, [storageKey]);

  function setQty(itemId: string, qty: number) {
    setCart((prev) => {
      const next = { ...prev };
      if (qty === 0) {
        delete next[itemId];
      } else {
        next[itemId] = { qty, milk: prev[itemId]?.milk ?? null };
      }
      return next;
    });
  }

  function setMilk(itemId: string, milk: 'full_cream' | 'skimmed') {
    setCart((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], milk },
    }));
  }

  const selectedItems = menuItems.filter((i) => cart[i.id]?.qty > 0);
  const totalItems = selectedItems.reduce((s, i) => s + (cart[i.id]?.qty ?? 0), 0);
  const totalPrice = selectedItems.reduce(
    (s, i) => s + i.price * (cart[i.id]?.qty ?? 0),
    0
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = t('validation.nameRequired');
    if (!phone.trim()) newErrors.phone = t('validation.phoneRequired');
    if (selectedItems.length === 0) newErrors.items = t('validation.noItems');

    for (const item of selectedItems) {
      if (item.has_milk_option && !cart[item.id]?.milk) {
        const displayName = locale === 'ar' ? item.name_ar : item.name_en;
        newErrors[`milk_${item.id}`] = t('validation.milkRequired', { name: displayName });
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const items: OrderItem[] = selectedItems.map((item) => ({
        item_id: item.id,
        name_en: item.name_en,
        name_ar: item.name_ar,
        qty: cart[item.id].qty,
        milk: cart[item.id].milk,
        price: item.price,
      }));

      const totalAmount = items.reduce((s, i) => s + i.price * i.qty, 0);

      const supabase = createBrowserClient();
      const { data, error } = await supabase
        .from('orders')
        .insert({
          umbrella_id: umbrella.id,
          umbrella_number: umbrella.number,
          customer_name: name.trim(),
          customer_phone: phone.trim(),
          items: items as unknown as import('@/lib/database.types').Json,
          notes: notes.trim() || null,
          total_amount: totalAmount,
        })
        .select('id')
        .single();

      if (error || !data) throw new Error(error?.message ?? 'Insert failed');

      localStorage.setItem(storageKey, data.id);
      setOrderId(data.id);
    } catch (err) {
      setErrors({ submit: String(err) });
    } finally {
      setSubmitting(false);
    }
  }

  // Success screen
  if (orderId) {
    return (
      <div className="min-h-screen bg-sand-50 flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="text-6xl">🌊</div>
        <h1 className="text-2xl font-bold text-teal-800">{t('orderSuccess')}</h1>
        <Link
          href={`/${locale}/order-status/${orderId}`}
          className="px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors"
        >
          {t('checkStatus')}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand-50 pb-32">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-sand-50/95 backdrop-blur border-b border-sand-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-teal-800">🌊 Seaside</h1>
            <p className="text-sm text-gray-500">{t('umbrella', { number: umbrella.number })}</p>
          </div>
          <LanguageToggle className="text-teal-700 border-teal-300" />
        </div>
      </header>

      {/* Existing order banner */}
      {existingOrderId && (
        <div className="max-w-3xl mx-auto px-4 pt-3">
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-2">
            <span className="text-amber-800">{t('existingOrder')}</span>
            <Link
              href={`/${locale}/order-status/${existingOrderId}`}
              className="text-amber-700 font-medium underline shrink-0"
            >
              {t('existingOrderLink')} →
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
          {/* Customer info */}
          <div className="bg-white rounded-2xl shadow-sm border border-sand-100 p-4 space-y-3">
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('customerName')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder-gray-400"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1 ps-1">{errors.name}</p>}
            </div>
            <div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('customerPhone')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder-gray-400"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1 ps-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Menu grid */}
          <h2 className="text-lg font-semibold text-gray-700 px-1">{t('title')}</h2>
          {errors.items && (
            <p className="text-red-500 text-sm px-1">{errors.items}</p>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {menuItems.map((item) => (
              <div key={item.id}>
                <MenuItemCard
                  item={item}
                  entry={cart[item.id] ?? { qty: 0, milk: null }}
                  onQtyChange={(qty) => setQty(item.id, qty)}
                  onMilkChange={(milk) => setMilk(item.id, milk)}
                />
                {errors[`milk_${item.id}`] && (
                  <p className="text-red-500 text-xs mt-1 px-1">{errors[`milk_${item.id}`]}</p>
                )}
              </div>
            ))}
          </div>

          {/* Notes */}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('notes')}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-teal-400 placeholder-gray-400 resize-none"
          />

          {errors.submit && (
            <p className="text-red-500 text-sm px-1">{errors.submit}</p>
          )}
        </div>

        {/* Sticky bottom bar */}
        {totalItems > 0 && (
          <div className="fixed bottom-0 inset-x-0 bg-white border-t border-sand-200 shadow-lg px-4 py-3 z-10">
            <div className="max-w-3xl mx-auto flex items-center gap-4">
              <div className="flex-1">
                <p className="text-sm text-gray-500">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
                <p className="font-bold text-teal-800 text-lg">{totalPrice.toFixed(2)} EGP</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold text-base
                  hover:bg-teal-700 disabled:opacity-60 transition-colors flex items-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? t('placing') : t('placeOrder')}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
