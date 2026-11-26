// Modelo de datos. No depende de la interfaz: se puede reutilizar
// tal cual si más adelante la app se convierte en nativa.

export interface Student {
  id: string;
  /** Seudónimo. Nunca el nombre real. */
  alias: string;
  createdAt: string; // fecha y hora ISO
  /** true si viene de los alumnos de ejemplo. */
  sample?: boolean;
  /** Clases fijas de cada semana. */
  slots?: Slot[];
  /** Cambios de una sola semana: clases canceladas o movidas. */
  changes?: SlotChange[];
}

/** Cambio puntual de una clase fija. Sin `moveTo`, la clase se cancela ese día. */
export interface SlotChange {
  id: string;
  slotId: string;
  /** Día en que tocaba la clase, AAAA-MM-DD. */
  date: string;
  moveTo?: { date: string; time: string };
}

/** Una clase fija semanal: día y hora. */
export interface Slot {
  id: string;
  /** 1 = lunes … 7 = domingo. */
  weekday: number;
  /** Hora de inicio, HH:MM. */
  time: string;
}

export interface Lesson {
  id: string;
  studentId: string;
  /** Día de la clase, AAAA-MM-DD. */
  date: string;
  /** Qué vio en la clase. */
  seen: string;
  /** Qué le costó. */
  hard: string;
  /** Qué le resultó fácil. */
  easy: string;
  note?: string;
  createdAt: string;
  sample?: boolean;
}

/** Qué tipo de propuesta es, dentro de una guía. */
export type GuideItemKind = 'mejorar' | 'aprovechar' | 'clase';

/** Lo que ha decidido la profesora sobre una propuesta. */
export type GuideItemStatus = 'pendiente' | 'aceptada' | 'descartada';

export interface GuideItem {
  id: string;
  kind: GuideItemKind;
  /** La propuesta tal como llegó. */
  text: string;
  /** Por qué se propone, en una línea. */
  reason: string;
  /** Título y apartado de la fuente, si la hay. Nunca texto copiado. */
  source?: string;
  status: GuideItemStatus;
  /** Si la profesora la ha editado, su versión. */
  editedText?: string;
}

export interface Guide {
  id: string;
  studentId: string;
  createdAt: string;
  /** 'ejemplo': escrita con plantillas, sin IA. 'ia': propuesta por la IA. */
  origin: 'ejemplo' | 'ia';
  /** Clases que se tuvieron en cuenta. */
  lessonIds: string[];
  items: GuideItem[];
  sample?: boolean;
}

export interface Backup {
  app: 'registro-clases';
  version: 2;
  exportedAt: string;
  students: Student[];
  lessons: Lesson[];
  guides: Guide[];
}
