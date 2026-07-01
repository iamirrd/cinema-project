import { getTranslations } from 'next-intl/server';
import { moviesApi } from '@/lib/api';
import MovieCard from '@/components/MovieCard';
import type { Movie } from '@/lib/types';

export default async function MoviesPage() {
  const t = await getTranslations('movies');

  let movies: Movie[] = [];
  try {
    const all = await moviesApi.list();
    movies = all.filter(m => m.showtimes_count > 0);
  } catch {
    // Backend may be offline during build/dev
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-amber-400 mb-8">{t('title')}</h1>

      {movies.length === 0 ? (
        <p className="text-zinc-500 text-center py-20">{t('no_movies')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {movies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              viewShowtimesLabel={t('view_showtimes')}
              durationLabel={t('duration')}
            />
          ))}
        </div>
      )}
    </main>
  );
}
