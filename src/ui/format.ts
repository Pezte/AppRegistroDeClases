const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];
const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function toDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysBetween(iso: string) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((start.getTime() - toDate(iso).getTime()) / 86400000);
}

/** "hoy", "ayer", "hace 5 días" o "3 nov". */
export function relativeDay(iso: string): string {
  const diff = daysBetween(iso);
  if (diff === 0) return 'hoy';
  if (diff === 1) return 'ayer';
  if (diff > 1 && diff < 14) return `hace ${diff} días`;
  return shortDate(iso);
}

export function shortDate(iso: string): string {
  const d = toDate(iso);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${sameYear ? '' : ` ${d.getFullYear()}`}`;
}

export function longDate(iso: string): string {
  const d = toDate(iso);
  return `${WEEKDAYS[d.getDay()]} ${shortDate(iso)}`;
}
