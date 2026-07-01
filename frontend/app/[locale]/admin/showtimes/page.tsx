import { cookies } from 'next/headers';
import { showTimesApi, moviesApi, hallsApi } from '@/lib/api';
import type { ShowTime, Movie, CinemaHall } from '@/lib/types';
import AdminShowtimesList from './AdminShowtimesList';

export default async function AdminShowtimesPage() {
  const jar = await cookies();
  const token = jar.get('access_token')?.value ?? '';

  let showtimes: ShowTime[]   = [];
  let movies:    Movie[]      = [];
  let halls:     CinemaHall[] = [];
  let accessDenied = false;

  try {
    [showtimes, movies, halls] = await Promise.all([
      showTimesApi.list(token),
      moviesApi.list(),
      hallsApi.list(token),
    ]);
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
      <h1 className="text-2xl font-bold text-amber-400 mb-8">Showtimes</h1>
      <AdminShowtimesList showtimes={showtimes} movies={movies} halls={halls} token={token} />
    </main>
  );
}
