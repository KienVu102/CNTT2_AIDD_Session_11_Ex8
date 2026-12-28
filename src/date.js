export function formatDateVN(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function addDaysISO(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const utc = Date.UTC(year, month - 1, day + days);
  return new Date(utc).toISOString().slice(0, 10);
}

export function generateWeeklyDates(startDate, weeks) {
  const dates = [];
  for (let i = 0; i < weeks; i += 1) {
    dates.push(addDaysISO(startDate, i * 7));
  }
  return dates;
}

export function getCurrentLocalDateTime(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`,
  };
}

export function isBookingNotStarted(booking, current = getCurrentLocalDateTime()) {
  if (!booking || !booking.date || !booking.startTime) return false;
  return booking.date > current.date || (booking.date === current.date && booking.startTime > current.time);
}

const TIME_HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidTimeRange(startTime, endTime) {
  if (typeof startTime !== 'string' || typeof endTime !== 'string') return false;
  if (!TIME_HHMM_RE.test(startTime) || !TIME_HHMM_RE.test(endTime)) return false;
  return endTime > startTime;
}
