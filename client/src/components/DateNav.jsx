import { formatDisplayDate, getLocalDateString, shiftDateString } from '../utils/date';

export default function DateNav({ date, onChange }) {
  const today = getLocalDateString();
  const isToday = date === today;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, -1))}
          className="min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 font-mono-tech text-xs uppercase tracking-wider text-white/85 hover:bg-white/10 hover:text-white transition cursor-pointer"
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
          className="min-h-[40px] flex-1 sm:flex-none rounded-xl border border-white/15 bg-black/35 px-3 py-2 font-mono-tech text-xs text-[#FFE4A7] focus:border-[#EDB000] focus:outline-none"
          aria-label="Select date"
        />

        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, 1))}
          className="min-h-[40px] rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 font-mono-tech text-xs uppercase tracking-wider text-white/85 hover:bg-white/10 hover:text-white transition cursor-pointer"
          aria-label="Next day"
        >
          Next &rarr;
        </button>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5">
        <span className="font-display text-sm font-medium text-white/85">
          {formatDisplayDate(date)}
        </span>
        {isToday ? (
          <span className="rounded-full bg-[#EDB000] px-3 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#1A0E0A]">
            Today
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onChange(today)}
            className="min-h-[34px] rounded-full border border-[#FFE4A7]/35 bg-[#FFE4A7]/10 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#FFE4A7] hover:bg-[#FFE4A7]/20 transition cursor-pointer"
          >
            Jump Today
          </button>
        )}
      </div>
    </div>
  );
}
