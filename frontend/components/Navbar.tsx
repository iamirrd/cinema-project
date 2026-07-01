'use client';

import { useTranslations, useLocale } from 'next-intl';
import { useRouter, usePathname, Link } from '@/i18n/navigation';
import { useRouter as useNextRouter } from 'next/navigation';

interface NavbarProps {
  username: string | null;
}

export default function Navbar({ username }: NavbarProps) {
  const t = useTranslations('nav');
  const locale = useLocale();
  const intlRouter = useRouter();
  const pathname = usePathname();
  const nextRouter = useNextRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    nextRouter.push('/');
    nextRouter.refresh();
  }

  function toggleLocale() {
    const next = locale === 'en' ? 'fa' : 'en';
    intlRouter.replace(pathname, { locale: next });
  }

  return (
    <nav className="sticky top-0 z-50 bg-zinc-950/90 backdrop-blur border-b border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Brand */}
        <Link href="/" className="text-amber-400 font-bold text-lg tracking-wide shrink-0">
          🎬 Cinema
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-zinc-400 hover:text-amber-400 transition-colors">
            {t('home')}
          </Link>
          <Link href="/movies" className="text-zinc-400 hover:text-amber-400 transition-colors">
            {t('movies')}
          </Link>
        </div>

        {/* Right section: auth + locale */}
        <div className="flex items-center gap-3 text-sm shrink-0">

          {/* Locale toggle */}
          <button
            onClick={toggleLocale}
            className="px-2 py-1 rounded border border-zinc-700 text-zinc-400 hover:border-amber-500 hover:text-amber-400 transition-colors text-xs font-mono"
          >
            {locale === 'en' ? 'FA' : 'EN'}
          </button>

          {username ? (
            <>
              <Link
                href="/profile"
                className="text-zinc-300 hover:text-amber-400 transition-colors"
              >
                {username}
              </Link>
              <button
                onClick={handleLogout}
                className="text-zinc-500 hover:text-red-400 transition-colors"
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="text-zinc-400 hover:text-amber-400 transition-colors"
              >
                {t('login')}
              </Link>
              <Link
                href="/auth/register"
                className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-3 py-1 rounded-lg transition-colors"
              >
                {t('register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
