import type { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase-server';
import OrdersPage from '@/components/owner/OrdersPage';
import type { Order } from '@/lib/database.types';

export const metadata: Metadata = { title: 'Seaside — Orders' };
export const dynamic = 'force-dynamic';

export default async function OwnerOrdersPage() {
  const supabase = createServerClient();
  const { data: orders } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  return <OrdersPage initialOrders={(orders ?? []) as unknown as Order[]} />;
}
