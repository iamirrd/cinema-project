'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { showTimesApi } from '@/lib/api';
import ShowtimeForm from '@/components/admin/ShowtimeForm';
import type { ShowTime, Movie, CinemaHall } from '@/lib/types';

interface Props {
  showtimes: ShowTime[];
  movies: Movie[];
  halls: CinemaHall[];
  token: string;
}

export default function AdminShowtimesList({ showtimes, movies, halls, token: _token }: Props) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);

  async function handleDelete(id: number) {
    if (!confirm('Delete this showtime?')) return;
    const token = getAccessToken();
    if (!token) return;
    try {
      await showTimesApi.delete(id, token);
      router.refresh();
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'detail' in err
        ? String((err as { detail: string }).detail)
        : err && typeof err === 'object' && 'error' in err
          ? String((err as { error: string }).error)
          : 'Delete failed';
      alert(msg);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <ShowtimeForm movies={movies} halls={halls} />

      <div className="flex flex-col gap-2">
        {showtimes.length === 0 && (
          <p className="text-zinc-500 text-center py-8">No showtimes yet.</p>
        )}
        {showtimes.map(st => (
          <div key={st.id}>
            {editingId === st.id ? (
              <ShowtimeForm
                showtime={st}
                movies={movies}
                halls={halls}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-3 gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-100 truncate">{st.movie_title}</p>
                  <p className="text-xs text-zinc-500">
                    {st.hall_name} · {st.start_time.slice(0, 5)} · {st.price.toLocaleString()} T
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setEditingId(st.id)}
                    className="text-xs text-zinc-400 hover:text-amber-400 px-3 py-1 border border-zinc-700 rounded-lg transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(st.id)}
                    className="text-xs text-zinc-400 hover:text-red-400 px-3 py-1 border border-zinc-700 rounded-lg transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
