import type { Metadata } from 'next';
import LoginForm from '@/components/owner/LoginForm';

export const metadata: Metadata = { title: 'Seaside — Owner Login' };

export default function LoginPage({ params }: { params: { locale: string } }) {
  return <LoginForm locale={params.locale} />;
}
