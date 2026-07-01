'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { moviesApi } from '@/lib/api';
import type { Movie } from '@/lib/types';

interface Props {
  movie?: Movie;
  onCancel?: () => void;
}

export default function MovieForm({ movie, onCancel }: Props) {
  const router = useRouter();
  const isEdit = !!movie;

  const [title,       setTitle]       = useState(movie?.title       ?? '');
  const [description, setDescription] = useState(movie?.description ?? '');
  const [duration,    setDuration]    = useState(movie?.duration    ?? 90);
  const [release,     setRelease]     = useState(movie?.release     ?? '');
  const [poster,      setPoster]      = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(movie?.poster_url ?? null);
  const [error,       setError]       = useState('');
  const [loading,     setLoading]     = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const token = getAccessToken();
    if (!token) { setError('Not authenticated'); setLoading(false); return; }

    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('duration', String(duration));
      if (release) fd.append('release', release);
      if (poster) fd.append('poster', poster);

      if (isEdit) {
        await moviesApi.update(movie.id, fd, token);
      } else {
        await moviesApi.create(fd, token);
      }
      router.refresh();
      if (!isEdit) {
        setTitle(''); setDescription(''); setDuration(90); setRelease('');
        setPoster(null); setPosterPreview(null);
      }
      onCancel?.();
    } catch (err: unknown) {
      setError(JSON.stringify(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3">
      <h3 className="text-amber-400 font-semibold text-sm">{isEdit ? 'Edit Movie' : 'Add Movie'}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          className="col-span-2 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500"
        />
        <textarea
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="col-span-2 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500 resize-none"
        />
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Duration (min)</label>
          <input
            type="number" min={1}
            value={duration}
            onChange={e => setDuration(Number(e.target.value))}
            required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Release date</label>
          <input
            type="date"
            value={release}
            onChange={e => setRelease(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Poster upload */}
      <div className="flex flex-col gap-2">
        <label className="text-xs text-zinc-500">Poster image</label>
        <div className="flex items-center gap-3">
          {posterPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={posterPreview} alt="preview" className="w-16 h-20 object-cover rounded-lg border border-zinc-700" />
          )}
          <label className="cursor-pointer flex-1">
            <div className="border border-dashed border-zinc-600 hover:border-amber-500 rounded-lg px-3 py-2 text-xs text-zinc-400 hover:text-amber-400 transition-colors text-center">
              {poster ? poster.name : 'Click to choose image'}
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={e => {
                const file = e.target.files?.[0] ?? null;
                setPoster(file);
                if (file) setPosterPreview(URL.createObjectURL(file));
              }}
            />
          </label>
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
