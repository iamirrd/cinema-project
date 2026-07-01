'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { moviesApi } from '@/lib/api';
import MovieForm from '@/components/admin/MovieForm';
import type { Movie } from '@/lib/types';

export default function AdminMoviesList({ movies, token: _token }: { movies: Movie[]; token: string }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);

  async function handleDelete(id: number) {
    if (!confirm('Delete this movie?')) return;
    const token = getAccessToken();
    if (!token) return;
    try {
      await moviesApi.delete(id, token);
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
      {/* Add form */}
      <MovieForm />

      {/* List */}
      <div className="flex flex-col gap-2">
        {movies.length === 0 && (
          <p className="text-zinc-500 text-center py-8">No movies yet.</p>
        )}
        {movies.map(movie => (
          <div key={movie.id}>
            {editingId === movie.id ? (
              <MovieForm movie={movie} onCancel={() => setEditingId(null)} />
            ) : (
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-3 gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-zinc-100 truncate">{movie.title}</p>
                  <p className="text-xs text-zinc-500">{movie.duration} min · {movie.showtimes_count} shows</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setEditingId(movie.id)}
                    className="text-xs text-zinc-400 hover:text-amber-400 px-3 py-1 border border-zinc-700 rounded-lg transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(movie.id)}
                    className="text-xs text-zinc-400 hover:text-red-400 px-3 py-1 border border-zinc-700 rounded-lg transition-colors"
                  >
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
