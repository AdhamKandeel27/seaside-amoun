import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase-server';
import ChangePasswordForm from '@/components/owner/ChangePasswordForm';

export const metadata: Metadata = { title: 'Seaside — Set Password' };

export default async function ChangePasswordPage({ params }: { params: { locale: string } }) {
  const supabase = createServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect(`/${params.locale}/login`);
  }

  return <ChangePasswordForm locale={params.locale} />;
}
