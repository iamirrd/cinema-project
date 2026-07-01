import { cookies } from 'next/headers';
import { hallsApi } from '@/lib/api';
import type { CinemaHall } from '@/lib/types';
import AdminHallsList from './AdminHallsList';

export default async function AdminHallsPage() {
  const jar = await cookies();
  const token = jar.get('access_token')?.value ?? '';

  let halls: CinemaHall[] = [];
  let accessDenied = false;

  try {
    halls = await hallsApi.list(token);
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
      <h1 className="text-2xl font-bold text-amber-400 mb-8">Cinema Halls</h1>
      <AdminHallsList halls={halls} token={token} />
    </main>
  );
}
