// Piezas comunes de la interfaz: iconos, barra superior, pestañas y botón flotante.
import type { CSSProperties, ReactNode } from 'react';
import { paths } from './router';

const ICONS = {
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M20 6 9 17l-5-5" />,
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </>
  ),
  x: <path d="M18 6 6 18M6 6l12 12" />,
  undo: (
    <>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10a6 6 0 0 1 0 12h-2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21a7 7 0 0 1 14 0" />
      <path d="M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3" />
    </>
  ),
  backup: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </>
  ),
  upload: (
    <>
      <path d="M12 15V3M7 8l5-5 5 5" />
      <path d="M5 21h14" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
  up: <path d="m6 15 6-6 6 6" />,
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  back: <path d="m15 18-6-6 6-6" />,
  forward: <path d="m9 18 6-6-6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
};

export type IconName = keyof typeof ICONS;

export function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

interface TopBarProps {
  title: string;
  /** Enlace de vuelta. Por defecto, a la lista de alumnos. */
  back?: { href: string; label: string } | true;
  children?: ReactNode;
}

export function TopBar({ title, back, children }: TopBarProps) {
  const link = back === true ? { href: paths.home, label: 'Alumnos' } : back;
  return (
    <header className="topbar">
      {link && (
        <a className="topbar-back" href={link.href}>
          <Icon name="back" />
          {link.label}
        </a>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  );
}

export function TabBar({ current }: { current: 'home' | 'week' | 'settings' }) {
  return (
    <nav className="tabbar" aria-label="Secciones">
      <div className="tabbar-inner">
        <a className="tab" href={paths.home} aria-current={current === 'home' ? 'page' : undefined}>
          <span className="tab-ico"><Icon name="users" /></span>
          <span className="tab-label">Alumnos</span>
        </a>
        <a className="tab" href={paths.week} aria-current={current === 'week' ? 'page' : undefined}>
          <span className="tab-ico"><Icon name="calendar" /></span>
          <span className="tab-label">Semana</span>
        </a>
        <a className="tab" href={paths.settings} aria-current={current === 'settings' ? 'page' : undefined}>
          <span className="tab-ico"><Icon name="settings" /></span>
          <span className="tab-label">Ajustes</span>
        </a>
      </div>
    </nav>
  );
}

export function Fab({ href, label, overTabBar }: { href: string; label: string; overTabBar?: boolean }) {
  return (
    <a className={`fab${overTabBar ? ' fab-over-tabbar' : ''}`} href={href}>
      <Icon name="plus" />
      {label}
    </a>
  );
}

/** Inicial del seudónimo. En claro, cuadrado de color estable por alumno (texto blanco,
    contraste de 5:1 o más); en oscuro, círculo en el acento suave. */
const AVATAR_COLORS = ['#0f766e', '#6d28d9', '#b45309', '#1d4ed8', '#be123c', '#15803d'];
export function Avatar({ alias }: { alias: string }) {
  let h = 0;
  for (const ch of alias) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  const initial = [...alias.trim()][0]?.toLocaleUpperCase('es') ?? '?';
  const style = { '--av': AVATAR_COLORS[h % AVATAR_COLORS.length] } as CSSProperties;
  return (
    <span className="avatar" style={style} aria-hidden="true">
      {initial}
    </span>
  );
}

/**
 * Pentagrama con una nota por clase registrada (las 8 últimas, de izquierda a derecha
 * en orden de fecha). La altura de cada nota es decorativa: sigue una línea melódica
 * fija y no representa ningún dato. La última clase va en el color de acento.
 */
export function LessonStaff({ count }: { count: number }) {
  const shown = Math.min(count, 8);
  const contour = [5, 4, 3, 4, 2, 3, 1, 2]; // posiciones en el pentagrama, 0 = línea superior
  const lineY = (i: number) => 8 + i * 10; // 5 líneas: 8, 18, 28, 38, 48
  const W = 320;
  const start = 34;
  const step = shown > 1 ? Math.min(34, (W - start - 20) / (shown - 1)) : 0;
  return (
    <svg className="staff" viewBox={`0 0 ${W} 56`} preserveAspectRatio="xMinYMid meet" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1="0" x2={W} y1={lineY(i)} y2={lineY(i)} stroke="currentColor" strokeWidth="1" />
      ))}
      <line x1="0.5" x2="0.5" y1={lineY(0)} y2={lineY(4)} stroke="currentColor" strokeWidth="1" />
      {Array.from({ length: shown }, (_, k) => {
        const pos = contour[(count - shown + k) % contour.length];
        const cy = 8 + pos * 5 + 10; // medio espacio por posición
        const cx = start + k * step;
        const last = k === shown - 1;
        return (
          <g key={k}>
            <ellipse className={last ? 'note note-last' : 'note'} cx={cx} cy={cy} rx="6.4" ry="4.6" transform={`rotate(-20 ${cx} ${cy})`} />
            <line className={last ? 'stem stem-last' : 'stem'} x1={cx + 5} x2={cx + 5} y1={cy - 1} y2={cy - 22} strokeWidth="1.6" />
          </g>
        );
      })}
    </svg>
  );
}


/**
 * Ilustración de la primera pantalla: dos octavas de teclado con un acorde de do mayor
 * (do, mi, sol) pulsado y sus tres notas subiendo por encima. Dibujada en SVG para que
 * se vea nítida en cualquier pantalla y cambie de color con el modo claro u oscuro.
 */
export function KeyboardArt() {
  const W = 24; // ancho de tecla blanca
  const whites = 14;
  const pressed = new Set([0, 2, 4]); // do, mi, sol
  const blackAfter = [0, 1, 3, 4, 5]; // do#, re#, fa#, sol#, la# en cada octava
  const top = 58;
  const notes = [
    { key: 0, y: 48 },
    { key: 2, y: 37 },
    { key: 4, y: 26 },
  ];
  return (
    <svg className="keys-art" viewBox={`0 0 ${W * whites} 150`} aria-hidden="true">
      {notes.map(({ key, y }) => {
        const cx = key * W + W / 2;
        return (
          <g key={key} className="keys-note">
            <ellipse cx={cx} cy={y} rx="6.5" ry="4.8" transform={`rotate(-20 ${cx} ${y})`} />
            <line x1={cx + 5.6} x2={cx + 5.6} y1={y - 1} y2={y - 22} strokeWidth="1.8" />
          </g>
        );
      })}
      {/* Barra que une las plicas de las tres corcheas */}
      <path
        className="keys-beam"
        d={`M${W / 2 + 4.7} ${48 - 23} L${4 * W + W / 2 + 6.5} ${26 - 23} L${4 * W + W / 2 + 6.5} ${26 - 18} L${W / 2 + 4.7} ${48 - 18} Z`}
      />
      {Array.from({ length: whites }, (_, i) => (
        <rect
          key={i}
          className={pressed.has(i) ? 'key-white key-on' : 'key-white'}
          x={i * W + 0.75}
          y={top}
          width={W - 1.5}
          height={90}
          rx="4"
        />
      ))}
      {Array.from({ length: 2 }, (_, octave) =>
        blackAfter.map((b) => (
          <rect key={`${octave}-${b}`} className="key-black" x={(octave * 7 + b + 1) * W - 7} y={top} width={14} height={56} rx="3" />
        )),
      )}
    </svg>
  );
}
