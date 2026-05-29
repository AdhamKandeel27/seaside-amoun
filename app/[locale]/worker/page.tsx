import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { createServerClient } from '@/lib/supabase-server';
import PinScreen from '@/components/worker/PinScreen';
import WorkerDashboard from '@/components/worker/WorkerDashboard';
import type { Order } from '@/lib/database.types';

export const metadata: Metadata = { title: 'Seaside — Worker Portal' };

export const dynamic = 'force-dynamic';

export default async function WorkerPage() {
  const cookieStore = cookies();
  const isAuthenticated = cookieStore.get('worker_token')?.value === 'authenticated';

  if (!isAuthenticated) {
    return <PinScreen />;
  }

  // Fetch pending orders, oldest first
  const supabase = createServerClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  return <WorkerDashboard initialOrders={(orders ?? []) as unknown as Order[]} />;
}
