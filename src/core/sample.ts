// Alumnos inventados para enseñar la app en el portfolio.
// No representan a ningún alumno ni a ninguna profesora real,
// ni reflejan un método pedagógico concreto.

import type { Lesson, Student } from './types';

interface SampleLesson {
  daysAgo: number;
  seen: string;
  hard: string;
  easy: string;
  note?: string;
}

// Cada alumno tiene una clase fija semanal, el mismo día de la semana que su última clase.
const SAMPLE: { alias: string; time: string; lessons: SampleLesson[] }[] = [
  {
    alias: 'Colibrí',
    time: '17:00',
    lessons: [
      {
        daysAgo: 14,
        seen: 'Do central y las teclas blancas de do a sol con la mano derecha.',
        hard: 'Usar el dedo 4 sin que se le doble.',
        easy: 'Encontrar el do en cualquier parte del teclado.',
      },
      {
        daysAgo: 7,
        seen: 'Canción de cinco notas con la mano derecha.',
        hard: 'Usar el dedo 4 sin que se le doble.',
        easy: 'Seguir el pulso con palmas.',
        note: 'Llegó cansado. Funcionó mejor tocar un rato de pie.',
      },
      {
        daysAgo: 1,
        seen: 'La misma canción, con acompañamiento de la profesora.',
        hard: 'Mantener el pulso cuando la profesora acompaña.',
        easy: 'Leer las notas de la canción.',
      },
    ],
  },
  {
    alias: 'Faro',
    time: '18:30',
    lessons: [
      {
        daysAgo: 10,
        seen: 'Acorde de do en el ukelele y rasgueo hacia abajo.',
        hard: 'No apagar las cuerdas con los dedos al pisar.',
        easy: 'Cantar mientras rasguea.',
      },
      {
        daysAgo: 3,
        seen: 'Cambio entre do y la menor.',
        hard: 'Cambiar de acorde sin parar el rasgueo.',
        easy: 'Cantar mientras rasguea.',
      },
    ],
  },
  {
    alias: 'Nube',
    time: '10:00',
    lessons: [
      {
        daysAgo: 21,
        seen: 'Canciones con gestos y juego de sonido y silencio.',
        hard: 'Quedarse quieto en el silencio.',
        easy: 'Imitar ritmos cortos con palmas.',
        note: 'Ha faltado las dos semanas siguientes.',
      },
    ],
  },
];

function shift(todayIso: string, days: number): string {
  const [y, m, d] = todayIso.split('-').map(Number);
  const date = new Date(y, m - 1, d - days);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function buildSampleData(newId: () => string, todayIso: string, weekdayOf: (iso: string) => number) {
  const students: Student[] = [];
  const lessons: Lesson[] = [];
  for (const s of SAMPLE) {
    const firstDay = Math.max(...s.lessons.map((l) => l.daysAgo));
    const student: Student = {
      id: newId(),
      alias: s.alias,
      createdAt: `${shift(todayIso, firstDay)}T09:00:00.000Z`,
      sample: true,
      slots: [{ id: newId(), weekday: weekdayOf(shift(todayIso, Math.min(...s.lessons.map((l) => l.daysAgo)))), time: s.time }],
    };
    students.push(student);
    for (const l of s.lessons) {
      const date = shift(todayIso, l.daysAgo);
      lessons.push({
        id: newId(),
        studentId: student.id,
        date,
        seen: l.seen,
        hard: l.hard,
        easy: l.easy,
        note: l.note,
        createdAt: `${date}T18:00:00.000Z`,
        sample: true,
      });
    }
  }
  return { students, lessons };
}
