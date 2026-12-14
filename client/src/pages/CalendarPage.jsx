import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchHomeworkByMonth } from '../api/client';
import {
  formatMonthTitle,
  getLocalDateString,
  getLocalMonthString,
  getMonthGridDays,
  shiftMonthString,
} from '../utils/date';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarPage() {
  const navigate = useNavigate();
  const [month, setMonth] = useState(() => getLocalMonthString());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = getLocalDateString();
  const currentMonth = getLocalMonthString();
  const isCurrentMonth = month === currentMonth;

  const loadMonth = useCallback(async (targetMonth) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchHomeworkByMonth(targetMonth);
      setSummary(data);
    } catch (err) {
      setError(err.message || 'Failed to load calendar');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMonth(month);
  }, [month, loadMonth]);

  const cells = getMonthGridDays(month);
  const daysMap = summary?.days || {};
  const totalMonthTasks = Object.values(daysMap).reduce((sum, d) => sum + d.total, 0);

  function handleSelectDate(dateStr) {
    if (dateStr === today) {
      navigate('/');
    } else {
      navigate(`/?date=${encodeURIComponent(dateStr)}`);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p
            className="font-mono-tech text-xs uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            {summary?.semester ? summary.semester.name : 'Monthly Chart'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            {formatMonthTitle(month)}{' '}
            <span
              className="inline-block rounded-2xl px-3 py-0.5"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              {loading ? '...' : `${totalMonthTasks} ${totalMonthTasks === 1 ? 'task' : 'tasks'}`}
            </span>
          </h1>
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl border p-1.5 shadow-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonthString(m, -1))}
            className="min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
            }}
            aria-label="Previous month"
          >
            &larr; Prev
          </button>

          <button
            type="button"
            onClick={() => setMonth(currentMonth)}
            disabled={isCurrentMonth}
            className="min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
            style={
              isCurrentMonth
                ? {
                    backgroundColor: 'var(--accent-gold)',
                    color: 'var(--accent-gold-ink)',
                  }
                : {
                    backgroundColor: 'var(--accent-gold-soft)',
                    color: 'var(--accent-gold-ink)',
                  }
            }
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => setMonth((m) => shiftMonthString(m, 1))}
            className="min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
            }}
            aria-label="Next month"
          >
            Next &rarr;
          </button>
        </div>
      </header>

      {error && (
        <div
          className="rounded-2xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          {error}
        </div>
      )}

      <section
        aria-label="Monthly homework calendar"
        className="overflow-hidden rounded-3xl border shadow-sm"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Weekday header */}
        <div
          className="grid grid-cols-7 border-b font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--bg-surface-muted)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {WEEKDAYS.map((dayName) => (
            <div key={dayName} className="px-2 py-2.5 text-center">
              {dayName}
            </div>
          ))}
        </div>

        {/* Calendar day cells */}
        <div className="grid grid-cols-7">
          {cells.map((cell, idx) => {
            const info = daysMap[cell.date];
            const isToday = cell.date === today;
            const hasTasks = info && info.total > 0;
            const allDone = hasTasks && info.completed === info.total;
            const isRightEdge = (idx + 1) % 7 === 0;

            return (
              <button
                key={cell.date}
                type="button"
                onClick={() => handleSelectDate(cell.date)}
                className={`group flex min-h-[76px] sm:min-h-[104px] flex-col justify-between border-b p-1.5 sm:p-2.5 text-left transition cursor-pointer ${
                  isRightEdge ? '' : 'border-r'
                } ${cell.inMonth ? '' : 'opacity-45'}`}
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: isToday ? 'var(--bg-work-card)' : 'transparent',
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="inline-flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full font-mono-tech text-xs font-semibold transition"
                    style={
                      isToday
                        ? {
                            backgroundColor: 'var(--accent-gold)',
                            color: 'var(--accent-gold-ink)',
                          }
                        : {
                            color: 'var(--text-primary)',
                          }
                    }
                  >
                    {cell.day}
                  </span>
                </div>

                {hasTasks && (
                  <div className="mt-1">
                    <span
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 sm:px-2 py-0.5 font-mono-tech text-[10px] sm:text-[11px] font-semibold"
                      style={
                        allDone
                          ? {
                              backgroundColor: 'var(--success-bg)',
                              color: 'var(--success-text)',
                            }
                          : {
                              backgroundColor: 'var(--accent-gold-soft)',
                              color: 'var(--accent-gold-ink)',
                            }
                      }
                    >
                      <span className="sm:hidden">{info.total}</span>
                      <span className="hidden sm:inline">
                        {info.total} {info.total === 1 ? 'task' : 'tasks'}
                      </span>
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
