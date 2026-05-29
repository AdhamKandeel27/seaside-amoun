import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { createServerClient } from '@/lib/supabase-server';
import MenuClient from '@/components/menu/MenuClient';

interface Props {
  params: { locale: string; umbrellaId: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: 'Seaside — Menu' };
}

export default async function MenuPage({ params }: Props) {
  const t = await getTranslations('umbrellas');
  const supabase = createServerClient();

  const { data: umbrella } = await supabase
    .from('umbrellas')
    .select('*')
    .eq('id', params.umbrellaId)
    .maybeSingle();

  // Invalid QR
  if (!umbrella) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-5xl mb-4">🌊</div>
          <p className="text-lg text-gray-700">{t('invalidQr')}</p>
        </div>
      </div>
    );
  }

  // Inactive umbrella (must use anon-accessible query; but server component uses anon key by default)
  if (!umbrella.active) {
    return (
      <div className="min-h-screen bg-sand-50 flex items-center justify-center p-8 text-center">
        <div>
          <div className="text-5xl mb-4">🌊</div>
          <p className="text-lg text-gray-700">{t('unavailable')}</p>
        </div>
      </div>
    );
  }

  const { data: menuItems } = await supabase
    .from('menu_items')
    .select('*')
    .eq('available', true)
    .order('created_at');

  return (
    <MenuClient
      umbrella={umbrella}
      menuItems={menuItems ?? []}
    />
  );
}
