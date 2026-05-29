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

const CATEGORY_ORDER = [
  'hot_coffee', 'chocolate', 'mocha', 'tea', 'soft_drinks',
  'mojito', 'frappe', 'milk_blend', 'iced_coffee', 'iced_soft_drinks', 'matcha',
];

const CATEGORY_META: Record<string, { en: string; ar: string; icon: string }> = {
  hot_coffee:       { en: 'Hot Coffee',            ar: 'قهوة ساخنة',           icon: '☕' },
  chocolate:        { en: 'Hot & Iced Chocolate',  ar: 'شوكولاتة ساخنة وباردة', icon: '🍫' },
  mocha:            { en: 'Mocha',                 ar: 'موكا',                  icon: '☕' },
  tea:              { en: 'Tea',                   ar: 'شاي',                   icon: '🍵' },
  soft_drinks:      { en: 'Water & Soft Drinks',   ar: 'مياه ومشروبات',         icon: '💧' },
  mojito:           { en: 'Mojito',                ar: 'موهيتو',                icon: '🌿' },
  frappe:           { en: 'Frappe',                ar: 'فرابيه',                icon: '🥤' },
  milk_blend:       { en: 'Milk Blend',            ar: 'ميلك بليند',            icon: '🥛' },
  iced_coffee:      { en: 'Iced Coffee',           ar: 'قهوة مثلجة',            icon: '☕' },
  iced_soft_drinks: { en: 'Iced & Soft Drinks',    ar: 'مشروبات باردة',         icon: '🧊' },
  matcha:           { en: 'Matcha',                ar: 'ماتشا',                 icon: '🍵' },
};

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
    setCart((prev) => ({ ...prev, [itemId]: { ...prev[itemId], milk } }));
  }

  const selectedItems = menuItems.filter((i) => cart[i.id]?.qty > 0);
  const totalItems = selectedItems.reduce((s, i) => s + (cart[i.id]?.qty ?? 0), 0);
  const totalPrice = selectedItems.reduce((s, i) => s + i.price * (cart[i.id]?.qty ?? 0), 0);

  // Group by category in defined order
  const grouped = [
    ...CATEGORY_ORDER.map((cat) => ({
      key: cat,
      meta: CATEGORY_META[cat],
      items: menuItems.filter((item) => item.category === cat),
    })).filter((g) => g.items.length > 0),
    // Catch-all for uncategorized items
    {
      key: '__other__',
      meta: { en: 'Other', ar: 'أخرى', icon: '🍽️' },
      items: menuItems.filter((item) => !item.category || !CATEGORY_ORDER.includes(item.category)),
    },
  ].filter((g) => g.items.length > 0);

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

  // ── Success screen ──────────────────────────────────────────────────────────
  if (orderId) {
    return (
      <div className="min-h-screen bg-blush flex flex-col items-center justify-center p-6 text-center gap-6">
        <div className="text-6xl">🌊</div>
        <h2 className="text-2xl font-bold text-driftwood">{t('orderSuccess')}</h2>
        <Link
          href={`/${locale}/order-status/${orderId}`}
          className="px-8 py-3 bg-driftwood text-cream rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          {t('checkStatus')}
        </Link>
      </div>
    );
  }

  // ── Menu ────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-blush pb-32">

      {/* Header */}
      <header className="sticky top-0 z-10 bg-blush/95 backdrop-blur border-b border-shore px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-driftwood tracking-wide">Sea Side</h1>
            <p className="text-xs text-driftwood/60 mt-0.5">
              {t('umbrella', { number: umbrella.number })}
            </p>
          </div>
          <LanguageToggle className="text-driftwood border-shore text-xs" />
        </div>
      </header>

      {/* Existing order banner */}
      {existingOrderId && (
        <div className="max-w-3xl mx-auto px-4 pt-3">
          <div className="bg-cream border border-shore rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-2">
            <span className="text-driftwood/80">{t('existingOrder')}</span>
            <Link href={`/${locale}/order-status/${existingOrderId}`}
              className="text-driftwood font-semibold underline shrink-0">
              {t('existingOrderLink')} →
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="max-w-3xl mx-auto px-4 pt-5 space-y-6">

          {/* Customer info */}
          <div className="bg-cream rounded-2xl border border-shore p-4 space-y-3">
            <div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('customerName')}
                className="w-full px-4 py-3 rounded-xl border border-shore bg-blush text-driftwood text-base
                  placeholder-driftwood/40 focus:outline-none focus:ring-2 focus:ring-driftwood/30"
              />
              {errors.name && <p className="text-red-600 text-xs mt-1 ps-1">{errors.name}</p>}
            </div>
            <div>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('customerPhone')}
                className="w-full px-4 py-3 rounded-xl border border-shore bg-blush text-driftwood text-base
                  placeholder-driftwood/40 focus:outline-none focus:ring-2 focus:ring-driftwood/30"
              />
              {errors.phone && <p className="text-red-600 text-xs mt-1 ps-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Menu title */}
          <div className="text-center">
            <h2 className="text-2xl font-bold text-driftwood tracking-wide">{t('title')}</h2>
            <p className="text-driftwood/50 text-sm mt-1">〜〜〜</p>
          </div>

          {errors.items && (
            <p className="text-red-600 text-sm text-center">{errors.items}</p>
          )}

          {/* Category sections */}
          {grouped.map((group, gIdx) => {
            const label = locale === 'ar' ? group.meta.ar : group.meta.en;
            return (
              <div key={group.key}>
                {/* Section header — dark pill */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-2 bg-driftwood text-cream px-4 py-2 rounded-xl text-sm font-semibold">
                    <span>{group.meta.icon}</span>
                    <span>{label}</span>
                  </div>
                  <div className="flex-1 border-t border-dashed border-shore" />
                </div>

                {/* Items grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5">
                  {group.items.map((item) => (
                    <div key={item.id}>
                      <MenuItemCard
                        item={item}
                        entry={cart[item.id] ?? { qty: 0, milk: null }}
                        onQtyChange={(qty) => setQty(item.id, qty)}
                        onMilkChange={(milk) => setMilk(item.id, milk)}
                      />
                      {errors[`milk_${item.id}`] && (
                        <p className="text-red-600 text-xs mt-1 px-1">{errors[`milk_${item.id}`]}</p>
                      )}
                    </div>
                  ))}
                </div>

                {/* Wave divider between sections */}
                {gIdx < grouped.length - 1 && (
                  <p className="text-center text-shore text-lg mt-5 tracking-widest select-none">
                    〜 〜 〜
                  </p>
                )}
              </div>
            );
          })}

          {/* Notes */}
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t('notes')}
            rows={3}
            className="w-full px-4 py-3 rounded-xl border border-shore bg-cream text-driftwood text-base
              placeholder-driftwood/40 focus:outline-none focus:ring-2 focus:ring-driftwood/30 resize-none"
          />

          {errors.submit && <p className="text-red-600 text-sm text-center">{errors.submit}</p>}

          {/* Footer tagline */}
          <p className="text-center text-driftwood/40 text-xs pb-2 italic">
            Enjoy your favorite drink with the perfect sea view 🌊
          </p>
        </div>

        {/* Sticky bottom bar */}
        {totalItems > 0 && (
          <div className="fixed bottom-0 inset-x-0 bg-driftwood shadow-lg px-4 py-3 z-10">
            <div className="max-w-3xl mx-auto flex items-center gap-4">
              <div className="flex-1">
                <p className="text-xs text-cream/60">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
                <p className="font-bold text-cream text-lg">{totalPrice.toFixed(0)} EGP</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-cream text-driftwood rounded-xl font-bold text-base
                  hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center gap-2"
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
