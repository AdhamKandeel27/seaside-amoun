'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { createBrowserClient } from '@/lib/supabase';
import LanguageToggle from '@/components/shared/LanguageToggle';

export default function OwnerNav() {
  const t = useTranslations('owner');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    { href: `/${locale}/owner/orders`, label: t('orders') },
    { href: `/${locale}/owner/menu-items`, label: t('menuItems') },
    { href: `/${locale}/owner/umbrellas`, label: t('umbrellas') },
    { href: `/${locale}/owner/settings`, label: t('settings') },
  ];

  async function handleSignOut() {
    const supabase = createBrowserClient();
    await supabase.auth.signOut();
    router.push(`/${locale}/login`);
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-1 h-14">
        <Link href={`/${locale}/owner/orders`} className="font-bold text-teal-700 me-4 shrink-0">
          🌊 Seaside
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto flex-1 min-w-0">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors
                ${pathname.startsWith(item.href)
                  ? 'bg-teal-50 text-teal-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 shrink-0 ms-2">
          <LanguageToggle className="text-gray-600 border-gray-300 text-xs" />
          <button
            onClick={handleSignOut}
            className="px-3 py-1.5 text-sm text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
          >
            {t('signOut')}
          </button>
        </div>
      </div>
    </header>
  );
}
