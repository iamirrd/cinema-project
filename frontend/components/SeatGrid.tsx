'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { seatsApi } from '@/lib/api';
import { getAccessToken } from '@/lib/auth';
import type { Seat, ShowTime, StoredReservation } from '@/lib/types';
import CountdownTimer from './CountdownTimer';

const STORAGE_KEY = 'cinema_reservations';

type SeatStatus = 'available' | 'selected' | 'held' | 'taken' | 'mine';

function getSeatStatus(seat: Seat, selectedIds: Set<number>, myReservedIds: Set<number>): SeatStatus {
  if (myReservedIds.has(seat.id)) return 'mine';
  if (!seat.is_available) {
    return seat.reserved_until !== null ? 'held' : 'taken';
  }
  if (selectedIds.has(seat.id)) return 'selected';
  return 'available';
}

const STATUS_CLASSES: Record<SeatStatus, string> = {
  available: 'bg-zinc-700 hover:bg-green-500 hover:text-black cursor-pointer text-zinc-400',
  selected:  'bg-green-500 text-black cursor-pointer ring-2 ring-green-300 scale-110 shadow-green-500/40 shadow-md',
  held:      'bg-yellow-900/60 text-yellow-700 cursor-not-allowed',
  taken:     'bg-red-950 text-red-800 cursor-not-allowed',
  mine:      'bg-amber-500 text-black cursor-default ring-2 ring-amber-300',
};

interface Props {
  seats: Seat[];
  showtime: ShowTime;
}

export default function SeatGrid({ seats, showtime }: Props) {
  const t = useTranslations('seats');

  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [myReservedIds, setMyReservedIds] = useState<Set<number>>(new Set());
  const [confirmedReservations, setConfirmedReservations] = useState<Array<{ seat: Seat; expiresAt: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { grid, maxRow, maxCol } = useMemo(() => {
    const map = new Map<string, Seat>();
    let maxRow = 0;
    let maxCol = 0;
    for (const s of seats) {
      map.set(`${s.row}-${s.column}`, s);
      if (s.row > maxRow) maxRow = s.row;
      if (s.column > maxCol) maxCol = s.column;
    }
    return { grid: map, maxRow, maxCol };
  }, [seats]);

  const selectedSeats = useMemo(
    () => seats.filter(s => selectedIds.has(s.id)),
    [seats, selectedIds]
  );

  function toggleSeat(seat: Seat) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(seat.id)) next.delete(seat.id);
      else next.add(seat.id);
      return next;
    });
    setError('');
  }

  async function handleReserve() {
    if (selectedIds.size === 0) return;
    setLoading(true);
    setError('');

    const token = getAccessToken();
    if (!token) {
      setError('Not authenticated — please log in again');
      setLoading(false);
      return;
    }

    const newReservations: Array<{ seat: Seat; expiresAt: string }> = [];
    const newReservedIds = new Set(myReservedIds);
    const storedPrev: StoredReservation[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');

    for (const seat of selectedSeats) {
      try {
        const res = await seatsApi.reserve(showtime.id, seat.id, token);

        storedPrev.push({
          seatId:     seat.id,
          showtimeId: showtime.id,
          row:        seat.row,
          rowLabel:   seat.row_label,
          column:     seat.column,
          expiresAt:  res.expires_at,
          movieTitle: showtime.movie_title,
          hallName:   showtime.hall_name,
          startTime:  showtime.start_time,
          price:      showtime.price,
        });

        newReservations.push({ seat, expiresAt: res.expires_at });
        newReservedIds.add(seat.id);
      } catch (err: unknown) {
        const msg =
          err && typeof err === 'object' && 'error' in err
            ? String((err as { error: string }).error)
            : `Could not reserve seat ${seat.row_label}${seat.column}`;
        setError(msg);
        setLoading(false);
        return;
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(storedPrev));
    setMyReservedIds(newReservedIds);
    setConfirmedReservations(prev => [...prev, ...newReservations]);
    setSelectedIds(new Set());
    setLoading(false);
  }

  if (seats.length === 0) {
    return (
      <p className="text-zinc-500 text-center py-10">No seats configured for this showtime.</p>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8">

      {/* Screen bar */}
      <div className="w-full max-w-2xl px-4">
        <div className="h-2 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70 mb-1" />
        <p className="text-center text-xs text-zinc-500 tracking-widest uppercase">{t('screen')}</p>
      </div>

      {/* Seat grid — centered */}
      <div className="w-full overflow-x-auto">
        <div className="flex justify-center">
          <div>
            {/* Column header */}
            <div className="flex gap-1.5 mb-1.5 ms-8">
              {Array.from({ length: maxCol }, (_, i) => (
                <span key={i} className="w-8 text-center text-[10px] text-zinc-600">
                  {i + 1}
                </span>
              ))}
            </div>

            {/* Rows */}
            {Array.from({ length: maxRow }, (_, rowIdx) => {
              const rowNum = rowIdx + 1;
              const rowLabel =
                grid.get(`${rowNum}-1`)?.row_label ?? String.fromCharCode(64 + rowNum);

              return (
                <div key={rowNum} className="flex items-center gap-1.5 mb-1.5">
                  <span className="w-6 text-[10px] text-zinc-500 text-center shrink-0">
                    {rowLabel}
                  </span>

                  {Array.from({ length: maxCol }, (_, colIdx) => {
                    const colNum = colIdx + 1;
                    const seat = grid.get(`${rowNum}-${colNum}`);

                    if (!seat) {
                      return <div key={colNum} className="w-8 h-8" />;
                    }

                    const status = getSeatStatus(seat, selectedIds, myReservedIds);
                    const isSelectable = status === 'available' || status === 'selected';

                    return (
                      <button
                        key={colNum}
                        title={`${rowLabel}${colNum}`}
                        disabled={!isSelectable}
                        onClick={() => isSelectable && toggleSeat(seat)}
                        className={`w-8 h-8 rounded-t-lg text-xs font-bold transition-all duration-150
                          ${STATUS_CLASSES[status]}
                        `}
                      >
                        {status === 'selected' ? '✓' : colNum}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-zinc-400">
        {[
          { color: 'bg-zinc-700',     label: t('available') },
          { color: 'bg-green-500',    label: 'Selected' },
          { color: 'bg-yellow-900/60',label: t('held') },
          { color: 'bg-red-950',      label: t('reserved') },
          { color: 'bg-amber-500',    label: 'Mine' },
        ].map(({ color, label }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={`w-4 h-4 rounded-sm inline-block ${color}`} />
            {label}
          </span>
        ))}
      </div>

      {/* Confirm panel */}
      {selectedIds.size > 0 && (
        <div className="bg-zinc-900 border border-zinc-700 rounded-xl px-6 py-5 flex flex-col items-center gap-3 w-full max-w-sm">
          <p className="text-zinc-100 font-semibold">
            {selectedIds.size} seat{selectedIds.size > 1 ? 's' : ''} selected
          </p>

          <div className="flex flex-wrap gap-2 justify-center">
            {selectedSeats.map(s => (
              <span
                key={s.id}
                className="bg-green-500/15 text-green-400 text-xs px-2.5 py-0.5 rounded-full border border-green-500/30"
              >
                {s.row_label}{s.column}
              </span>
            ))}
          </div>

          <p className="text-amber-400 font-medium text-sm">
            Total: {(selectedIds.size * showtime.price).toLocaleString()} Tomans
          </p>

          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          <button
            onClick={handleReserve}
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold py-2.5 rounded-lg transition-colors"
          >
            {loading ? 'Reserving…' : t('confirm')}
          </button>

          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Post-reservation countdown */}
      {confirmedReservations.length > 0 && (
        <div className="bg-zinc-900 border border-amber-800/60 rounded-xl px-6 py-5 flex flex-col items-center gap-3 w-full max-w-sm">
          <p className="text-zinc-400 text-sm">{t('timer_label')}</p>
          <CountdownTimer expiresAt={confirmedReservations[confirmedReservations.length - 1].expiresAt} />

          <div className="flex flex-wrap gap-2 justify-center">
            {confirmedReservations.map(({ seat }) => (
              <span
                key={seat.id}
                className="text-amber-400 text-xs bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20"
              >
                {seat.row_label}{seat.column}
              </span>
            ))}
          </div>

          <p className="text-zinc-500 text-xs mt-1">Proceed to payment before the timer expires</p>
        </div>
      )}
    </div>
  );
}
