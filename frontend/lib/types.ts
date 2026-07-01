export interface Movie {
  id: number;
  title: string;
  description: string;
  duration: number;
  release: string | null;
  showtimes_count: number;
  poster: string | null;      // relative path, used for write
  poster_url: string | null;  // absolute URL, used for display
}

export interface CinemaHall {
  id: number;
  name: string;
  rows: number;
  columns: number;
  total_seats: number; // server-computed: rows × columns
}

export interface ShowTime {
  id: number;
  movie: number;
  movie_title: string;
  movie_poster_url: string | null;
  hall: number;
  hall_name: string;
  start_time: string;
  price: number;
  available_seats: number;
}

export interface Seat {
  id: number;
  row: number;
  row_label: string;
  column: number;
  is_reserved: boolean;
  is_available: boolean;
  reserved_until: string | null;
}

export interface StoredReservation {
  seatId: number;
  showtimeId: number;
  row: number;
  rowLabel: string;
  column: number;
  expiresAt: string;
  movieTitle: string;
  hallName: string;
  startTime: string;
  price: number;
}

export interface ReserveResponse {
  message: string;
  seat: Seat;
  expires_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
  user: string;
}

export interface ApiError {
  error?: string;
  detail?: string;
  [field: string]: string | string[] | undefined;
}
