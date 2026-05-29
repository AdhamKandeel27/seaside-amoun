'use client';

import { useLocale } from 'next-intl';
import { useRouter, usePathname } from 'next/navigation';
import { useTransition } from 'react';

interface Props {
  className?: string;
}

export default function LanguageToggle({ className = '' }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const targetLocale = locale === 'en' ? 'ar' : 'en';
  const label = locale === 'en' ? 'العربية' : 'English';

  function handleToggle() {
    // Replace the current locale prefix in the pathname
    const newPath = pathname.replace(`/${locale}`, `/${targetLocale}`);
    startTransition(() => {
      router.push(newPath);
    });
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors
        border-current opacity-80 hover:opacity-100 disabled:opacity-50 ${className}`}
    >
      {label}
    </button>
  );
}
