import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { routing } from '@/i18n/routing';
import Navbar from '@/components/Navbar';
import '../globals.css';

export const metadata: Metadata = {
  title: 'Cinema',
  description: 'Cinema booking system',
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as 'en' | 'fa')) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'fa' ? 'rtl' : 'ltr';

  const jar = await cookies();
  const username = jar.get('username')?.value ?? null;

  return (
    <html lang={locale} dir={dir}>
      <body className="antialiased bg-zinc-950 text-zinc-100 min-h-screen">
        <NextIntlClientProvider messages={messages}>
          <Navbar username={username} />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
