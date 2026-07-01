import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { moviesApi, showTimesApi } from '@/lib/api';
import type { ShowTime } from '@/lib/types';

type Props = {
  params: Promise<{ id: string; locale: string }>;
};

export default async function MovieDetailPage({ params }: Props) {
  const { id } = await params;
  const movieId = Number(id);
  const t = await getTranslations('movie_detail');
  const tc = await getTranslations('common');

  // Movie is public
  let movie;
  try {
    movie = await moviesApi.get(movieId);
  } catch {
    notFound();
  }

  // Showtimes require auth
  const jar = await cookies();
  const token = jar.get('access_token')?.value;

  let showtimes: ShowTime[] = [];
  let authError = false;

  if (token) {
    try {
      const all = await showTimesApi.list(token);
      showtimes = all.filter(s => s.movie === movieId);
    } catch {
      authError = true;
    }
  }

  const releaseYear = movie.release ? new Date(movie.release).getFullYear() : null;

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      {/* Back link */}
      <Link
        href="/movies"
        className="text-zinc-500 hover:text-amber-400 text-sm transition-colors inline-flex items-center gap-1 mb-8"
      >
        ← {tc('back')}
      </Link>

      {/* Movie header */}
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        {/* Poster */}
        <div className="relative shrink-0 w-full md:w-48 h-72 rounded-xl overflow-hidden border border-zinc-800">
          {movie.poster_url ? (
            <Image
              src={movie.poster_url}
              alt={movie.title}
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-900 to-zinc-900 flex items-center justify-center text-6xl opacity-60">
              🎬
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold text-zinc-100">{movie.title}</h1>

          <div className="flex flex-wrap gap-2 text-sm">
            <span className="bg-zinc-800 text-zinc-400 px-3 py-1 rounded-full">
              {movie.duration} min
            </span>
            {releaseYear && (
              <span className="bg-zinc-800 text-zinc-400 px-3 py-1 rounded-full">
                {releaseYear}
              </span>
            )}
          </div>

          <p className="text-zinc-400 leading-relaxed mt-2">{movie.description}</p>
        </div>
      </div>

      {/* Showtimes section */}
      <section>
        <h2 className="text-xl font-semibold text-amber-400 mb-5">{t('showtimes')}</h2>

        {!token && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 text-center">
            <p className="text-zinc-400 mb-4">{t('login_to_book')}</p>
            <Link
              href="/auth/login"
              className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-5 py-2 rounded-lg transition-colors"
            >
              Login
            </Link>
          </div>
        )}

        {token && authError && (
          <p className="text-red-400">{tc('error')}</p>
        )}

        {token && !authError && showtimes.length === 0 && (
          <p className="text-zinc-500">{tc('loading')}…</p>
        )}

        {token && showtimes.length > 0 && (
          <div className="flex flex-col gap-3">
            {showtimes.map(showtime => (
              <div
                key={showtime.id}
                className="flex items-center justify-between bg-zinc-900 border border-zinc-800 hover:border-amber-800 rounded-xl px-5 py-4 transition-colors"
              >
                <div className="flex flex-col gap-1">
                  <span className="text-zinc-100 font-medium">
                    {showtime.start_time.slice(0, 5)}
                  </span>
                  <span className="text-zinc-500 text-sm">{showtime.hall_name}</span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-amber-400 font-semibold">
                    {t('price', { price: showtime.price.toLocaleString() })}
                  </span>
                  <Link
                    href={`/showtimes/${showtime.id}/seats`}
                    className="bg-amber-500 hover:bg-amber-400 text-black text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                  >
                    {t('select_seats')}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
