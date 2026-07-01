'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getAccessToken } from '@/lib/auth';
import { hallsApi } from '@/lib/api';
import HallForm from '@/components/admin/HallForm';
import type { CinemaHall } from '@/lib/types';

export default function AdminHallsList({ halls, token: _token }: { halls: CinemaHall[]; token: string }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);

  async function handleDelete(id: number) {
    if (!confirm('Delete this hall? All associated showtimes and seats will be removed.')) return;
    const token = getAccessToken();
    if (!token) return;
    try {
      await hallsApi.delete(id, token);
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
      <HallForm />

      <div className="flex flex-col gap-2">
        {halls.length === 0 && (
          <p className="text-zinc-500 text-center py-8">No halls yet.</p>
        )}
        {halls.map(hall => (
          <div key={hall.id}>
            {editingId === hall.id ? (
              <HallForm hall={hall} onCancel={() => setEditingId(null)} />
            ) : (
              <div className="flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-5 py-3 gap-3">
                <div>
                  <p className="font-medium text-zinc-100">{hall.name}</p>
                  <p className="text-xs text-zinc-500">{hall.rows} rows × {hall.columns} cols = {hall.total_seats} seats</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => setEditingId(hall.id)}
                    className="text-xs text-zinc-400 hover:text-amber-400 px-3 py-1 border border-zinc-700 rounded-lg transition-colors">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(hall.id)}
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
