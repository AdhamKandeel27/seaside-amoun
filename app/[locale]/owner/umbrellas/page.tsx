import type { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase-server';
import UmbrellasPage from '@/components/owner/UmbrellasPage';

export const metadata: Metadata = { title: 'Seaside — Umbrellas' };

export default async function OwnerUmbrellasPage() {
  const supabase = createServerClient();
  const { data: umbrellas } = await supabase
    .from('umbrellas')
    .select('*')
    .order('number');

  return <UmbrellasPage initialUmbrellas={umbrellas ?? []} />;
}
