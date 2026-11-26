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

/** Días de la semana, empezando por el lunes (1 = lunes). */
export const DAY_NAMES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const DAY_PLURAL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'];
export const DAY_SHORT = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase('es') + s.slice(1);

/** "Los martes a las 17:00" o "Martes a las 17:00 y jueves a las 18:30". */
export function slotsText(slots: { weekday: number; time: string }[]): string {
  if (slots.length === 1) return `Los ${DAY_PLURAL[slots[0].weekday - 1]} a las ${slots[0].time}`;
  const parts = slots.map((s) => `${DAY_NAMES[s.weekday - 1]} a las ${s.time}`);
  return capitalize(parts.slice(0, -1).join(', ') + ' y ' + parts[parts.length - 1]);
}

/** "24 – 30 nov" o "29 dic – 4 ene". */
export function weekRange(mondayIso: string, sundayIso: string): string {
  const a = toDate(mondayIso);
  const b = toDate(sundayIso);
  const left = a.getMonth() === b.getMonth() ? `${a.getDate()}` : `${a.getDate()} ${MONTHS[a.getMonth()]}`;
  return `${left} – ${b.getDate()} ${MONTHS[b.getMonth()]}`;
}

/** "Lunes 24". */
export function dayTitle(iso: string): string {
  const d = toDate(iso);
  return `${capitalize(WEEKDAYS[d.getDay()])} ${d.getDate()}`;
}
