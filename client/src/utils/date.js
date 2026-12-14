/**
 * Returns YYYY-MM-DD built from local time (avoids UTC day-shift before 05:30 IST).
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalMonthString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function shiftDateString(dateStr, deltaDays) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const local = new Date(year, month - 1, day);
  local.setDate(local.getDate() + deltaDays);
  return getLocalDateString(local);
}

export function shiftMonthString(monthStr, deltaMonths) {
  const [year, month] = monthStr.split('-').map(Number);
  const local = new Date(year, month - 1 + deltaMonths, 1);
  return getLocalMonthString(local);
}

export function formatDisplayDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  const local = new Date(year, month - 1, day);
  return local.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonthTitle(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const local = new Date(year, month - 1, 1);
  return local.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Builds a 7-column (Sun-Sat) grid of { date, day, inMonth } cells for YYYY-MM.
 */
export function getMonthGridDays(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const firstOfMonth = new Date(year, month - 1, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, month, 0).getDate();

  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
  const cells = [];

  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(year, month - 1, 1 - startWeekday + i);
    cells.push({
      date: getLocalDateString(cellDate),
      day: cellDate.getDate(),
      inMonth: cellDate.getMonth() === month - 1,
    });
  }

  return cells;
}
