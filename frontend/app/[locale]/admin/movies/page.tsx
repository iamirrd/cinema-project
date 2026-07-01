import { cookies } from 'next/headers';
import { moviesApi } from '@/lib/api';
import type { Movie } from '@/lib/types';
import AdminMoviesList from './AdminMoviesList';

export default async function AdminMoviesPage() {
  const jar = await cookies();
  const token = jar.get('access_token')?.value ?? '';

  let movies: Movie[] = [];
  let accessDenied = false;

  try {
    movies = await moviesApi.list();
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'detail' in err) accessDenied = true;
  }

  if (accessDenied) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-10">
        <p className="text-red-400">Access denied. Admin credentials required.</p>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-amber-400 mb-8">Movies</h1>
      <AdminMoviesList movies={movies} token={token} />
    </main>
  );
}
