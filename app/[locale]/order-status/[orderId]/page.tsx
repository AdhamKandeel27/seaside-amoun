import type { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase-server';
import OrderStatusClient from '@/components/menu/OrderStatusClient';
import type { Order } from '@/lib/database.types';

interface Props {
  params: { locale: string; orderId: string };
}

export const metadata: Metadata = { title: 'Seaside — Order Status' };

export default async function OrderStatusPage({ params }: Props) {
  const supabase = createServerClient();

  const { data: order } = await supabase
    .from('orders')
    .select('*')
    .eq('id', params.orderId)
    .maybeSingle();

  return <OrderStatusClient initialOrder={order ? (order as unknown as Order) : null} />;
}
