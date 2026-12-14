import { formatDisplayDate, getLocalDateString, shiftDateString } from '../utils/date';

export default function DateNav({ date, onChange }) {
  const today = getLocalDateString();
  const isToday = date === today;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/95 p-3 shadow-sm border border-[#4B2214]/15">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, -1))}
          className="rounded-lg bg-[#4B2214] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#3a1a0f] cursor-pointer"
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
          className="rounded-lg border border-[#4B2214]/30 bg-[#FFE4A7]/40 px-3 py-1.5 text-sm font-medium text-[#4B2214]"
          aria-label="Select date"
        />

        <button
          type="button"
          onClick={() => onChange(shiftDateString(date, 1))}
          className="rounded-lg bg-[#4B2214] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#3a1a0f] cursor-pointer"
          aria-label="Next day"
        >
          Next &rarr;
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-[#4B2214]">
          {formatDisplayDate(date)}
        </span>
        {isToday ? (
          <span className="rounded-full bg-[#EDB000] px-2.5 py-0.5 text-xs font-bold text-[#4B2214]">
            Today
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onChange(today)}
            className="rounded-lg border border-[#4B2214]/30 px-2.5 py-1 text-xs font-semibold text-[#4B2214] hover:bg-[#FFE4A7] cursor-pointer"
          >
            Jump to Today
          </button>
        )}
      </div>
    </div>
  );
}
