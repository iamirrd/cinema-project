'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { showTimesApi } from '@/lib/api';
import type { ShowTime, Movie, CinemaHall } from '@/lib/types';

interface Props {
  showtime?: ShowTime;
  movies: Movie[];
  halls: CinemaHall[];
  onCancel?: () => void;
}

export default function ShowtimeForm({ showtime, movies, halls, onCancel }: Props) {
  const router = useRouter();
  const isEdit = !!showtime;

  const [movieId,   setMovieId]   = useState(showtime?.movie    ?? (movies[0]?.id ?? 0));
  const [hallId,    setHallId]    = useState(showtime?.hall     ?? (halls[0]?.id  ?? 0));
  const [startTime, setStartTime] = useState(showtime?.start_time?.slice(0, 5) ?? '');
  const [price,     setPrice]     = useState(showtime?.price    ?? 50000);
  const [error,     setError]     = useState('');
  const [loading,   setLoading]   = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const token = getAccessToken();
    if (!token) { setError('Not authenticated'); setLoading(false); return; }

    try {
      const data = { movie: movieId, hall: hallId, start_time: startTime, price };
      if (isEdit) {
        await showTimesApi.update(showtime.id, data, token);
      } else {
        await showTimesApi.create(data as Omit<ShowTime, 'id'>, token);
      }
      router.refresh();
      if (!isEdit) { setStartTime(''); setPrice(50000); }
      onCancel?.();
    } catch (err: unknown) {
      setError(JSON.stringify(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3">
      <h3 className="text-amber-400 font-semibold text-sm">{isEdit ? 'Edit Showtime' : 'Add Showtime'}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Movie</label>
          <select value={movieId} onChange={e => setMovieId(Number(e.target.value))} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500">
            {movies.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Hall</label>
          <select value={hallId} onChange={e => setHallId(Number(e.target.value))} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500">
            {halls.map(h => <option key={h.id} value={h.id}>{h.name} ({h.total_seats} seats)</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Start time</label>
          <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Price (Tomans)</label>
          <input type="number" min={0} value={price} onChange={e => setPrice(Number(e.target.value))} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500" />
        </div>
      </div>

      {error && <p className="text-red-400 text-xs">{error}</p>}

      <div className="flex gap-2 justify-end">
        {onCancel && (
          <button type="button" onClick={onCancel}
            className="px-4 py-1.5 text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
            Cancel
          </button>
        )}
        <button type="submit" disabled={loading}
          className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold text-sm rounded-lg transition-colors">
          {loading ? '...' : 'Save'}
        </button>
      </div>
    </form>
  );
}
