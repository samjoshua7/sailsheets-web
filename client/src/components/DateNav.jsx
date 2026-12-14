import { formatDisplayDate, getLocalDateString, shiftDateString } from '../utils/date';

export default function DateNav({ date, onChange }) {
  const today = getLocalDateString();
  const isToday = date === today;

  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border p-3 shadow-sm backdrop-blur-md"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, -1))}
          className="min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer hover:opacity-80"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-primary)',
          }}
          aria-label="Previous day"
        >
          &larr; Prev
        </button>

        <input
          type="date"
          value={date}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value);
          }}
          className="min-h-[40px] flex-1 sm:flex-none rounded-xl border px-3 py-2 font-mono-tech text-xs focus:outline-none"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--bg-input)',
            color: 'var(--text-primary)',
          }}
          aria-label="Select date"
        />

        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, 1))}
          className="min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer hover:opacity-80"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-primary)',
          }}
          aria-label="Next day"
        >
          Next &rarr;
        </button>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5">
        <span className="font-display text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
          {formatDisplayDate(date)}
        </span>
        {isToday ? (
          <span
            className="rounded-full px-3 py-0.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--accent-gold)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            Today
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onChange(today)}
            className="min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer"
            style={{
              borderColor: 'var(--border-gold)',
              backgroundColor: 'var(--accent-gold-soft)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            Jump Today
          </button>
        )}
      </div>
    </div>
  );
}
