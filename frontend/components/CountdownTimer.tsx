'use client';

import { useState, useEffect } from 'react';
import { secondsUntil, formatCountdown } from '@/lib/auth';
import { useTranslations } from 'next-intl';

export default function CountdownTimer({ expiresAt }: { expiresAt: string }) {
  const t = useTranslations('seats');
  const [seconds, setSeconds] = useState(() => secondsUntil(expiresAt));

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds(secondsUntil(expiresAt));
    }, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (seconds === 0) {
    return (
      <span className="text-red-400 font-semibold animate-pulse">
        {t('expired')}
      </span>
    );
  }

  return (
    <span className={`font-mono font-bold text-xl tabular-nums ${seconds < 60 ? 'text-red-400 animate-pulse' : 'text-amber-400'}`}>
      {formatCountdown(seconds)}
    </span>
  );
}
