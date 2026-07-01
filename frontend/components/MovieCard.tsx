import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { Movie } from '@/lib/types';

const GRADIENTS = [
  'from-violet-900 to-zinc-900',
  'from-blue-900 to-zinc-900',
  'from-rose-900 to-zinc-900',
  'from-emerald-900 to-zinc-900',
  'from-orange-900 to-zinc-900',
];

interface Props {
  movie: Movie;
  viewShowtimesLabel: string;
  durationLabel: string;
}

export default function MovieCard({ movie, viewShowtimesLabel, durationLabel }: Props) {
  const gradient = GRADIENTS[movie.id % GRADIENTS.length];
  const releaseYear = movie.release ? new Date(movie.release).getFullYear() : null;

  return (
    <div className="flex flex-col rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900 hover:border-amber-800 transition-colors group">
      {/* Poster */}
      <div className="relative h-56 overflow-hidden">
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={movie.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            unoptimized
          />
        ) : (
          <div className={`h-full bg-gradient-to-br ${gradient} flex items-end p-4`}>
            <span className="text-4xl opacity-40 group-hover:opacity-60 transition-opacity">🎬</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col gap-2 p-4 flex-1">
        <h2 className="font-semibold text-zinc-100 text-base leading-snug line-clamp-2">
          {movie.title}
        </h2>

        <p className="text-zinc-500 text-sm line-clamp-2">{movie.description}</p>

        <div className="flex items-center gap-3 mt-auto pt-2 text-xs text-zinc-500">
          <span className="bg-zinc-800 px-2 py-0.5 rounded">
            {durationLabel.replace('{minutes}', String(movie.duration))}
          </span>
          {releaseYear && <span>{releaseYear}</span>}
          {movie.showtimes_count > 0 && (
            <span className="text-amber-600">{movie.showtimes_count} shows</span>
          )}
        </div>
      </div>

      {/* Action */}
      <div className="px-4 pb-4">
        <Link
          href={`/movies/${movie.id}`}
          className="block text-center bg-zinc-800 hover:bg-amber-500 hover:text-black text-zinc-300 text-sm font-medium py-2 rounded-lg transition-colors"
        >
          {viewShowtimesLabel}
        </Link>
      </div>
    </div>
  );
}
