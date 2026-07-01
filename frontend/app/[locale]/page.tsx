import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { moviesApi } from '@/lib/api';
import MovieCard from '@/components/MovieCard';
import type { Movie } from '@/lib/types';

export default async function HomePage() {
  const t = await getTranslations('home');
  const tm = await getTranslations('movies');

  let featured: Movie[] = [];
  try {
    const all = await moviesApi.list();
    // Show up to 4 movies, skip placeholder "test" entries
    featured = all
      .filter(m => m.showtimes_count > 0)
      .slice(0, 4);
  } catch {
    // backend offline
  }

  return (
    <main className="flex flex-col">

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center min-h-[70vh] px-4 text-center overflow-hidden">
        {/* Background image */}
        <Image
          src="/hero.jpg"
          alt="Cinema"
          fill
          priority
          className="object-cover object-center"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/65" />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center gap-6">
          <h1 className="text-5xl md:text-6xl font-bold text-amber-400 drop-shadow-lg">
            {t('hero_title')}
          </h1>
          <p className="text-zinc-200 text-lg max-w-md drop-shadow">
            {t('hero_subtitle')}
          </p>
          <Link
            href="/movies"
            className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-8 py-3 rounded-lg transition-colors text-lg shadow-lg"
          >
            {t('browse_movies')}
          </Link>
        </div>
      </section>

      {/* Featured movies */}
      {featured.length > 0 && (
        <section className="max-w-6xl mx-auto w-full px-4 py-14">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-100">Now Showing</h2>
            <Link
              href="/movies"
              className="text-amber-400 hover:text-amber-300 text-sm transition-colors"
            >
              View all →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {featured.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                viewShowtimesLabel={tm('view_showtimes')}
                durationLabel={tm('duration')}
              />
            ))}
          </div>
        </section>
      )}

    </main>
  );
}
