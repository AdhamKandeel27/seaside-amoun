'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createBrowserClient } from '@/lib/supabase';
import type { Order } from '@/lib/database.types';
import OrderCard from './OrderCard';
import LanguageToggle from '@/components/shared/LanguageToggle';

function playChime() {
  try {
    const ctx = (window as unknown as { _audioCtx: AudioContext })._audioCtx
      || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.frequency.value = 880;
    osc2.frequency.value = 1100;
    osc1.type = 'sine';
    osc2.type = 'sine';

    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime + 0.05);
    osc1.stop(ctx.currentTime + 0.2);
    osc2.stop(ctx.currentTime + 0.25);
  } catch {
    // ignore audio errors
  }
}

interface Props {
  initialOrders: Order[];
}

export default function WorkerDashboard({ initialOrders }: Props) {
  const t = useTranslations('worker');
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const inactivityTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_MS = 30 * 60 * 1000;

  // Inactivity logout
  function resetTimer() {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(async () => {
      await fetch('/api/worker-auth', { method: 'DELETE' });
      router.refresh();
    }, INACTIVITY_MS);
  }

  useEffect(() => {
    resetTimer();
    const events = ['click', 'touchstart', 'keypress', 'mousemove'];
    events.forEach((e) => window.addEventListener(e, resetTimer, { passive: true }));
    return () => {
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
      events.forEach((e) => window.removeEventListener(e, resetTimer));
    };
  }, []);

  // Realtime subscription
  useEffect(() => {
    const supabase = createBrowserClient();
    const channel = supabase
      .channel('worker-orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const newOrder = payload.new as Order;
          setOrders((prev) => [newOrder, ...prev]);
          setHighlighted((prev) => new Set(Array.from(prev).concat(newOrder.id)));
          playChime();
          setTimeout(() => {
            setHighlighted((prev) => {
              const next = new Set(prev);
              next.delete(newOrder.id);
              return next;
            });
          }, 3000);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          const updated = payload.new as Order;
          if (updated.status === 'done') {
            setOrders((prev) => prev.filter((o) => o.id !== updated.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function handleMarkDone(orderId: string) {
    const supabase = createBrowserClient();
    await supabase
      .from('orders')
      .update({ status: 'done', done_at: new Date().toISOString() })
      .eq('id', orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">🌊 Seaside — {t('title')}</h1>
          <div className="flex items-center gap-3">
            <LanguageToggle className="text-gray-600 border-gray-300" />
          </div>
        </div>
      </header>

      {/* Orders grid */}
      <main className="max-w-5xl mx-auto px-4 py-4">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-gray-400 text-center">
            <p className="text-4xl mb-4">✓</p>
            <p className="text-xl font-medium">{t('noOrders')}</p>
          </div>
        ) : (
          <AnimatePresence>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    backgroundColor: highlighted.has(order.id) ? '#fef3c7' : undefined,
                  }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
                  transition={{ duration: 0.3 }}
                >
                  <OrderCard order={order} onMarkDone={handleMarkDone} />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
