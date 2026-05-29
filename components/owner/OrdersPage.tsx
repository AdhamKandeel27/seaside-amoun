'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Loader2 } from 'lucide-react';
import { createBrowserClient } from '@/lib/supabase';
import type { Order, OrderItem } from '@/lib/database.types';

type StatusFilter = 'all' | 'pending' | 'done';
type DateFilter = 'today' | 'all';

interface Props {
  initialOrders: Order[];
}

export default function OrdersPage({ initialOrders }: Props) {
  const t = useTranslations('owner');
  const locale = useLocale();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [markingDone, setMarkingDone] = useState<Set<string>>(new Set());

  // Realtime
  useEffect(() => {
    const supabase = createBrowserClient();
    const channel = supabase
      .channel('owner-orders')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'orders',
      }, (payload) => {
        setOrders((prev) => [payload.new as unknown as Order, ...prev]);
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
      }, (payload) => {
        const updated = payload.new as unknown as Order;
        setOrders((prev) => prev.map((o) => o.id === updated.id ? updated : o));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  async function handleMarkDone(orderId: string) {
    setMarkingDone((prev) => new Set(Array.from(prev).concat(orderId)));
    const supabase = createBrowserClient();
    const { data } = await supabase
      .from('orders')
      .update({ status: 'done', done_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();
    if (data) {
      setOrders((prev) => prev.map((o) => o.id === orderId ? (data as unknown as Order) : o));
    }
    setMarkingDone((prev) => { const next = new Set(prev); next.delete(orderId); return next; });
  }

  // Apply filters
  const today = new Date().toDateString();
  const filtered = orders.filter((o) => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (dateFilter === 'today' && new Date(o.created_at).toDateString() !== today) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((s, o) => s + (o.total_amount ?? 0), 0);
  const pending = filtered.filter((o) => o.status === 'pending').length;
  const completed = filtered.filter((o) => o.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'done'] as StatusFilter[]).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${statusFilter === s ? 'bg-teal-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-teal-400'}`}
          >
            {s === 'all' ? t('filterAll') : s === 'pending' ? t('filterPending') : t('filterDone')}
          </button>
        ))}
        <div className="border-s border-gray-200 ms-1 ps-3 flex gap-2">
          {(['today', 'all'] as DateFilter[]).map((d) => (
            <button
              key={d}
              onClick={() => setDateFilter(d)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
                ${dateFilter === d ? 'bg-gray-800 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-400'}`}
            >
              {d === 'today' ? t('filterToday') : t('filterAllTime')}
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t('totalOrders'), value: filtered.length },
          { label: t('totalRevenue'), value: `${totalRevenue.toFixed(2)} EGP` },
          { label: t('pendingOrders'), value: pending },
          { label: t('completedOrders'), value: completed },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Orders table */}
      {filtered.length === 0 ? (
        <p className="text-gray-400 text-center py-12">{t('noOrders')}</p>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['#', 'Customer', 'Items', 'Total', 'Status', 'Time', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-start text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((order) => {
                  const items = order.items as OrderItem[];
                  const summary = items.map((i) => `${locale === 'ar' ? i.name_ar : i.name_en} ×${i.qty}`).join(', ');
                  const time = new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-bold text-teal-700">#{order.umbrella_number}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{order.customer_name}</p>
                        <p className="text-gray-400 text-xs">{order.customer_phone}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{summary}</td>
                      <td className="px-4 py-3 font-medium">{order.total_amount?.toFixed(2)} EGP</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium
                          ${order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">{time}</td>
                      <td className="px-4 py-3">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => handleMarkDone(order.id)}
                            disabled={markingDone.has(order.id)}
                            className="px-3 py-1.5 bg-teal-600 text-white text-xs rounded-lg
                              hover:bg-teal-700 disabled:opacity-60 flex items-center gap-1"
                          >
                            {markingDone.has(order.id) && <Loader2 className="w-3 h-3 animate-spin" />}
                            {t('markDone')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-gray-100">
            {filtered.map((order) => {
              const items = order.items as OrderItem[];
              const summary = items.map((i) => `${i.name_en} ×${i.qty}`).join(', ');
              return (
                <div key={order.id} className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-teal-700 text-lg">#{order.umbrella_number}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium
                      ${order.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="font-medium text-gray-900">{order.customer_name}</p>
                  <p className="text-sm text-gray-500">{summary}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-800">{order.total_amount?.toFixed(2)} EGP</span>
                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleMarkDone(order.id)}
                        disabled={markingDone.has(order.id)}
                        className="px-3 py-1.5 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 disabled:opacity-60"
                      >
                        {t('markDone')}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
