import type { Metadata } from 'next';
import { createServerClient } from '@/lib/supabase-server';
import QrPrintPage from '@/components/owner/QrPrintPage';

export const metadata: Metadata = { title: 'Seaside — Print All QR Codes' };

interface Props {
  params: { locale: string };
}

export default async function PrintAllQrPage({ params }: Props) {
  const supabase = createServerClient();
  const { data: umbrellas } = await supabase
    .from('umbrellas')
    .select('*')
    .eq('active', true)
    .order('number');

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const items = (umbrellas ?? []).map((u) => ({
    umbrellaId: u.id,
    number: u.number,
    url: `${appUrl}/menu/${u.id}`,
  }));

  return (
    <QrPrintPage
      items={items}
      backHref={`/${params.locale}/owner/umbrellas`}
      backLabel="← Back to umbrellas"
      title="Print All QR Codes"
    />
  );
}
