'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { hallsApi } from '@/lib/api';
import type { CinemaHall } from '@/lib/types';

interface Props {
  hall?: CinemaHall;
  onCancel?: () => void;
}

export default function HallForm({ hall, onCancel }: Props) {
  const router = useRouter();
  const isEdit = !!hall;

  const [name,    setName]    = useState(hall?.name    ?? '');
  const [rows,    setRows]    = useState(hall?.rows    ?? 8);
  const [columns, setColumns] = useState(hall?.columns ?? 10);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const token = getAccessToken();
    if (!token) { setError('Not authenticated'); setLoading(false); return; }

    try {
      if (isEdit) {
        await hallsApi.update(hall.id, { name, rows, columns }, token);
      } else {
        await hallsApi.create({ name, rows, columns }, token);
      }
      router.refresh();
      if (!isEdit) { setName(''); setRows(8); setColumns(10); }
      onCancel?.();
    } catch (err: unknown) {
      setError(JSON.stringify(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3">
      <h3 className="text-amber-400 font-semibold text-sm">{isEdit ? 'Edit Hall' : 'Add Hall'}</h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          placeholder="Hall name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          className="sm:col-span-3 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500"
        />
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Rows</label>
          <input type="number" min={1} value={rows} onChange={e => setRows(Number(e.target.value))} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500" />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs text-zinc-500">Columns</label>
          <input type="number" min={1} value={columns} onChange={e => setColumns(Number(e.target.value))} required
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 text-sm focus:outline-none focus:border-amber-500" />
        </div>
        <div className="flex flex-col gap-1 justify-end">
          <label className="text-xs text-zinc-500">Total seats</label>
          <p className="text-amber-400 font-semibold px-3 py-2">{rows * columns}</p>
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
