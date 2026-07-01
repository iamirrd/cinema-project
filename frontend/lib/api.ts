import type { Movie, CinemaHall, ShowTime, Seat, ReserveResponse, AuthTokens, ApiError } from './types';

// Server-side: call Django directly. Browser: go through the /api/proxy route handler
// which reads the cookie server-side and adds the Authorization header.
const BASE_URL = typeof window === 'undefined'
  ? (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8100/api')
  : '/api/proxy';

// ─── Core fetcher ────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;

  // Don't set Content-Type for FormData — browser sets it with the multipart boundary
  const isFormData = rest.body instanceof FormData;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!res.ok) {
    const err: ApiError = await res.json().catch(() => ({ error: res.statusText }));
    throw err;
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ─── Server-side helper (App Router server components / route handlers) ───────

export async function serverFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const { cookies } = await import('next/headers');
  const jar = await cookies();
  const token = jar.get('access_token')?.value;
  return apiFetch<T>(path, { ...options, token });
}

// ─── Client-side helper (reads token from cookie accessible to JS) ────────────

export function clientFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  return apiFetch<T>(path, options);
}

// ─── Auth endpoints ───────────────────────────────────────────────────────────

export const authApi = {
  register(username: string, password: string) {
    return apiFetch<{ message: string }>('/users/register/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  login(username: string, password: string) {
    return apiFetch<AuthTokens & { message: string }>('/users/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  logout(token: string) {
    return apiFetch<{ message: string }>('/users/logout/', {
      method: 'POST',
      token,
    });
  },
};

// ─── Movie endpoints ──────────────────────────────────────────────────────────

export const moviesApi = {
  list() {
    return apiFetch<Movie[]>('/movies/movies/');
  },

  get(id: number) {
    return apiFetch<Movie>(`/movies/movies/${id}/`);
  },

  create(data: FormData | Omit<Movie, 'id' | 'showtimes_count' | 'poster_url'>, token: string) {
    return apiFetch<Movie>('/movies/movies/', {
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
      token,
    });
  },

  update(id: number, data: FormData | Partial<Movie>, token: string) {
    return apiFetch<Movie>(`/movies/movies/${id}/`, {
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
      token,
    });
  },

  delete(id: number, token: string) {
    return apiFetch<void>(`/movies/movies/${id}/`, { method: 'DELETE', token });
  },
};

// ─── ShowTime endpoints ───────────────────────────────────────────────────────

export const showTimesApi = {
  list(token: string) {
    return apiFetch<ShowTime[]>('/movies/showtimes/', { token });
  },

  get(id: number, token: string) {
    return apiFetch<ShowTime>(`/movies/showtimes/${id}/`, { token });
  },

  create(data: Omit<ShowTime, 'id'>, token: string) {
    return apiFetch<ShowTime>('/movies/showtimes/', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
  },

  update(id: number, data: Partial<ShowTime>, token: string) {
    return apiFetch<ShowTime>(`/movies/showtimes/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    });
  },

  delete(id: number, token: string) {
    return apiFetch<void>(`/movies/showtimes/${id}/`, { method: 'DELETE', token });
  },
};

// ─── CinemaHall endpoints ─────────────────────────────────────────────────────

export const hallsApi = {
  list(token: string) {
    return apiFetch<CinemaHall[]>('/movies/cinemahalls/', { token });
  },

  get(id: number, token: string) {
    return apiFetch<CinemaHall>(`/movies/cinemahalls/${id}/`, { token });
  },

  create(data: Pick<CinemaHall, 'name' | 'rows' | 'columns'>, token: string) {
    return apiFetch<CinemaHall>('/movies/cinemahalls/', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
  },

  update(id: number, data: Partial<CinemaHall>, token: string) {
    return apiFetch<CinemaHall>(`/movies/cinemahalls/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    });
  },

  delete(id: number, token: string) {
    return apiFetch<void>(`/movies/cinemahalls/${id}/`, { method: 'DELETE', token });
  },
};

// ─── Seat / Reservation endpoints ─────────────────────────────────────────────

export const seatsApi = {
  list(showtimeId: number, token: string) {
    return apiFetch<Seat[]>(`/reservations/showtimes/${showtimeId}/seats/`, { token });
  },

  reserve(showtimeId: number, seatId: number, token: string) {
    return apiFetch<ReserveResponse>(
      `/reservations/showtimes/${showtimeId}/seats/${seatId}/reserve/`,
      { method: 'POST', token }
    );
  },
};
