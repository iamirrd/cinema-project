'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { getUsername, secondsUntil, formatCountdown } from '@/lib/auth';
import type { StoredReservation } from '@/lib/types';

const STORAGE_KEY = 'cinema_reservations';

function ReservationCard({ r }: { r: StoredReservation }) {
  const [seconds, setSeconds] = useState(() => secondsUntil(r.expiresAt));

  useEffect(() => {
    const t = setInterval(() => setSeconds(secondsUntil(r.expiresAt)), 1000);
    return () => clearInterval(t);
  }, [r.expiresAt]);

  const expired = seconds === 0;

  return (
    <div className={`bg-zinc-900 border rounded-xl p-5 flex flex-col gap-2 ${expired ? 'border-zinc-800 opacity-60' : 'border-zinc-700'}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-zinc-100">{r.movieTitle}</p>
          <p className="text-sm text-zinc-500">{r.hallName} · {r.startTime.slice(0, 5)}</p>
        </div>
        <span className="text-amber-400 font-semibold text-sm shrink-0">
          {r.price.toLocaleString()} T
        </span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="bg-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono">
          {r.rowLabel}{r.column}
        </span>
        {expired ? (
          <span className="text-red-500 text-xs">Reservation expired</span>
        ) : (
          <span className={`font-mono ${seconds < 60 ? 'text-red-400' : 'text-amber-400'}`}>
            {formatCountdown(seconds)}
          </span>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const t = useTranslations('profile');
  const [username, setUsername] = useState<string | null>(null);
  const [reservations, setReservations] = useState<StoredReservation[]>([]);

  useEffect(() => {
    setUsername(getUsername() ?? null);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setReservations(JSON.parse(raw));
    } catch {
      setReservations([]);
    }
  }, []);

  const active = reservations.filter(r => secondsUntil(r.expiresAt) > 0);
  const past   = reservations.filter(r => secondsUntil(r.expiresAt) === 0);

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-amber-500 text-black flex items-center justify-center text-2xl font-bold">
          {username?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">{username}</h1>
          <p className="text-zinc-500 text-sm">Cinema member</p>
        </div>
      </div>

      {/* Reservations */}
      <h2 className="text-lg font-semibold text-amber-400 mb-4">{t('title')}</h2>

      {reservations.length === 0 ? (
        <div className="text-center py-16 flex flex-col items-center gap-4">
          <span className="text-5xl opacity-30">🎬</span>
          <p className="text-zinc-500">{t('no_reservations')}</p>
          <Link
            href="/movies"
            className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-5 py-2 rounded-lg transition-colors text-sm"
          >
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {active.length > 0 && (
            <section>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-3">Active</p>
              <div className="flex flex-col gap-3">
                {active.map((r, i) => <ReservationCard key={i} r={r} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <p className="text-zinc-500 text-xs uppercase tracking-widest mb-3">Past</p>
              <div className="flex flex-col gap-3">
                {past.map((r, i) => <ReservationCard key={i} r={r} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  );
}
