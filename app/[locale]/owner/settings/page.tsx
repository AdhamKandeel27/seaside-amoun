import type { Metadata } from 'next';
import SettingsPage from '@/components/owner/SettingsPage';

export const metadata: Metadata = { title: 'Seaside — Settings' };

export default function OwnerSettingsPage() {
  return <SettingsPage />;
}
