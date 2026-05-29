import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { createServerClient } from '@/lib/supabase-server';
import OwnerNav from '@/components/owner/OwnerNav';

export default async function OwnerLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { locale: string };
}) {
  const supabase = createServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect(`/${params.locale}/login`);
  }

  // Check must_change_password
  const { data: profile } = await supabase
    .from('profiles')
    .select('must_change_password')
    .eq('id', session.user.id)
    .single();

  if (profile?.must_change_password) {
    redirect(`/${params.locale}/change-password`);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <OwnerNav />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
