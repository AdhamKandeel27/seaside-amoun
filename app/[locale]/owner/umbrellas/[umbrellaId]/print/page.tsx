import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createServerClient } from '@/lib/supabase-server';
import QrPrintPage from '@/components/owner/QrPrintPage';

export const metadata: Metadata = { title: 'Seaside — Print QR' };

interface Props {
  params: { locale: string; umbrellaId: string };
}

export default async function PrintSingleQrPage({ params }: Props) {
  const supabase = createServerClient();
  const { data: umbrella } = await supabase
    .from('umbrellas')
    .select('*')
    .eq('id', params.umbrellaId)
    .single();

  if (!umbrella) notFound();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  const url = `${appUrl}/menu/${umbrella.id}`;

  return (
    <QrPrintPage
      single
      items={[{ umbrellaId: umbrella.id, number: umbrella.number, url }]}
      backHref={`/${params.locale}/owner/umbrellas`}
      backLabel="← Back to umbrellas"
    />
  );
}
