import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { showTimesApi, seatsApi } from '@/lib/api';
import type { Seat } from '@/lib/types';
import SeatGrid from '@/components/SeatGrid';

type Props = { params: Promise<{ id: string }> };

export default async function SeatsPage({ params }: Props) {
  const { id } = await params;
  const showtimeId = Number(id);
  const t = await getTranslations('seats');
  const tc = await getTranslations('common');

  const jar = await cookies();
  const token = jar.get('access_token')?.value;
  if (!token) notFound();

  let showtime;
  try {
    showtime = await showTimesApi.get(showtimeId, token);
  } catch {
    notFound();
  }

  let seats: Seat[] = [];
  try {
    seats = await seatsApi.list(showtimeId, token);
  } catch {
    seats = [];
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <Link
        href={`/movies/${showtime.movie}`}
        className="text-zinc-500 hover:text-amber-400 text-sm transition-colors inline-flex items-center gap-1 mb-6"
      >
        ← {tc('back')}
      </Link>

      {/* Showtime info */}
      <div className="flex gap-5 mb-8 items-start">
        {showtime.movie_poster_url && (
          <div className="relative shrink-0 w-24 h-36 rounded-xl overflow-hidden border border-zinc-800 shadow-lg">
            <Image
              src={showtime.movie_poster_url}
              alt={showtime.movie_title}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}
        <div className="flex flex-col justify-center gap-2">
          <h1 className="text-2xl font-bold text-zinc-100">{showtime.movie_title}</h1>
          <div className="flex flex-wrap gap-3 text-sm text-zinc-400">
            <span>{showtime.hall_name}</span>
            <span>·</span>
            <span>{showtime.start_time.slice(0, 5)}</span>
            <span>·</span>
            <span className="text-amber-400">{showtime.price.toLocaleString()} Tomans</span>
          </div>
        </div>
      </div>

      <h2 className="text-lg font-semibold text-amber-400 mb-6">{t('title')}</h2>

      <SeatGrid seats={seats} showtime={showtime} />
    </main>
  );
}
