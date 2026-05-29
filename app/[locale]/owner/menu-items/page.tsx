import type { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase-server';
import MenuManagement from '@/components/owner/MenuManagement';

export const metadata: Metadata = { title: 'Seaside — Menu Management' };

export default async function MenuItemsPage() {
  const supabase = createServerClient();
  const { data: items } = await supabase
    .from('menu_items')
    .select('*')
    .order('created_at');

  return <MenuManagement initialItems={items ?? []} />;
}
