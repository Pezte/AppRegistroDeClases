// Generadores de guías. La interfaz no sabe cuál se usa:
// hoy es el de ejemplo; mañana será la IA, a través del servidor.

import type { GuideItem, Lesson, Student } from './types';

export interface GuideDraft {
  origin: 'ejemplo' | 'ia';
  items: Omit<GuideItem, 'id' | 'status'>[];
}

export interface GuideProvider {
  generate(student: Student, lessons: Lesson[]): Promise<GuideDraft>;
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

function day(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} de ${MONTHS[m - 1]}`;
}

/** Prepara un texto de la profesora para ir dentro de una frase. */
function inline(text: string) {
  const t = text.trim().replace(/[.;:,]+$/, '');
  return t.charAt(0).toLocaleLowerCase('es') + t.slice(1);
}

/** Texto de la profesora como frase suelta: mayúscula inicial y punto final. */
function sentence(text: string) {
  const t = text.trim().replace(/[.;:,]+$/, '');
  return `${t.charAt(0).toLocaleUpperCase('es')}${t.slice(1)}.`;
}

function same(a: string, b: string) {
  const n = (s: string) => s.trim().toLocaleLowerCase('es').replace(/[.;:,]+$/, '');
  return n(a) === n(b);
}

/**
 * Guía de ejemplo, sin IA. Reutiliza lo que la profesora anotó
 * con plantillas fijas. Sirve para probar cómo se revisa una guía,
 * no para dar consejos pedagógicos.
 */
export const exampleProvider: GuideProvider = {
  async generate(_student, lessons) {
    // lessons llega ordenado de la más reciente a la más antigua.
    const recent = lessons.slice(0, 3);
    const items: GuideDraft['items'] = [];

    const hard: { text: string; dates: string[] }[] = [];
    for (const l of recent) {
      if (!l.hard.trim()) continue;
      const found = hard.find((h) => same(h.text, l.hard));
      if (found) found.dates.push(l.date);
      else hard.push({ text: l.hard, dates: [l.date] });
    }
    for (const h of hard.slice(0, 2)) {
      items.push({
        kind: 'mejorar',
        text: sentence(h.text),
        reason:
          h.dates.length > 1
            ? `Apuntaste que le costó en ${h.dates.length} de las últimas clases.`
            : `Apuntaste que le costó el ${day(h.dates[0])}.`,
      });
    }

    const easy = recent.find((l) => l.easy.trim());
    if (easy) {
      items.push({
        kind: 'aprovechar',
        text: sentence(easy.easy),
        reason: `Apuntaste que le resultó fácil el ${day(easy.date)}.`,
      });
    }

    if (hard.length > 0 || easy) {
      // Lo anotado va entre paréntesis para que la frase funcione con cualquier redacción.
      const parts = [
        easy ? `Empezar por algo que le resulta fácil (${inline(easy.easy)})` : 'Empezar por algo que ya conozca',
        hard[0] ? `seguir con lo que le cuesta (${inline(hard[0].text)})` : 'seguir con algo nuevo',
        'terminar con una actividad que le guste',
      ];
      items.push({
        kind: 'clase',
        text: `${parts[0]}, ${parts[1]} y ${parts[2]}.`,
        reason: 'Es una plantilla fija. Con la IA, la propuesta se adapta a cada alumno.',
      });
    }

    // Pequeña espera para que la interfaz se pruebe como si consultara a la IA.
    await new Promise((r) => setTimeout(r, 600));
    return { origin: 'ejemplo', items };
  },
};
