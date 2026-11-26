// Lógica de la app: alumnos, clases, guías y copias de seguridad.
// La interfaz solo habla con este archivo, nunca directamente con el almacenamiento.

import { getAll, getByIndex, getOne, putMany, removeMany } from './db';
import { exampleProvider, type GuideDraft, type GuideProvider } from './guide';
import { buildRequest, parseResponse } from './manual';
import type { Backup, Guide, GuideItem, Lesson, Student } from './types';
import { buildSampleData } from './sample';

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Fecha de hoy en hora local, AAAA-MM-DD. */
export function today(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const byNewest = (a: Lesson, b: Lesson) =>
  b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);

// --- Alumnos ---

export interface StudentSummary extends Student {
  lastLesson?: Lesson;
  lessonCount: number;
  /** Propuestas de la última guía que la profesora aún no ha revisado. */
  pendingCount: number;
}

/** Alumnos con su última clase. Primero los que tuvieron clase más reciente. */
export async function listStudents(): Promise<StudentSummary[]> {
  const [students, lessons, guides] = await Promise.all([
    getAll<Student>('students'),
    getAll<Lesson>('lessons'),
    getAll<Guide>('guides'),
  ]);
  const latest = new Map<string, Guide>();
  for (const g of guides) {
    const cur = latest.get(g.studentId);
    if (!cur || g.createdAt > cur.createdAt) latest.set(g.studentId, g);
  }
  const byStudent = new Map<string, Lesson[]>();
  for (const l of lessons) {
    const list = byStudent.get(l.studentId) ?? [];
    list.push(l);
    byStudent.set(l.studentId, list);
  }
  return students
    .map((s) => {
      const own = (byStudent.get(s.id) ?? []).sort(byNewest);
      const pendingCount = latest.get(s.id)?.items.filter((i) => i.status === 'pendiente').length ?? 0;
      return { ...s, lastLesson: own[0], lessonCount: own.length, pendingCount };
    })
    .sort((a, b) => {
      const da = a.lastLesson?.date ?? a.createdAt.slice(0, 10);
      const db = b.lastLesson?.date ?? b.createdAt.slice(0, 10);
      return db.localeCompare(da) || a.alias.localeCompare(b.alias, 'es');
    });
}

export function getStudent(id: string) {
  return getOne<Student>('students', id);
}

export async function aliasExists(alias: string): Promise<boolean> {
  const wanted = normalize(alias);
  const students = await getAll<Student>('students');
  return students.some((s) => normalize(s.alias) === wanted);
}

export async function createStudent(alias: string): Promise<Student> {
  const clean = alias.trim();
  if (!clean) throw new Error('Escribe un apodo para el alumno.');
  if (await aliasExists(clean)) throw new Error('Ya tienes un alumno con ese apodo. Elige otro.');
  const student: Student = { id: newId(), alias: clean, createdAt: new Date().toISOString() };
  await putMany([{ store: 'students', value: student }]);
  return student;
}

function normalize(s: string) {
  return s.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// --- Clases ---

export async function listLessons(studentId: string): Promise<Lesson[]> {
  const lessons = await getByIndex<Lesson>('lessons', 'studentId', studentId);
  return lessons.sort(byNewest);
}

export interface LessonInput {
  studentId: string;
  date: string;
  seen: string;
  hard: string;
  easy: string;
  note?: string;
}

export async function addLesson(input: LessonInput): Promise<Lesson> {
  const seen = input.seen.trim();
  if (!seen) throw new Error('Cuéntanos al menos qué trabajó hoy.');
  const lesson: Lesson = {
    id: newId(),
    studentId: input.studentId,
    date: input.date || today(),
    seen,
    hard: input.hard.trim(),
    easy: input.easy.trim(),
    note: input.note?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  await putMany([{ store: 'lessons', value: lesson }]);
  return lesson;
}

export function deleteLesson(id: string) {
  return removeMany([{ store: 'lessons', id }]);
}

// --- Guías ---

/** Qué generador se usa. Cuando haya IA, solo cambia esta línea. */
let provider: GuideProvider = exampleProvider;
export function setGuideProvider(p: GuideProvider) {
  provider = p;
}

export async function latestGuide(studentId: string): Promise<Guide | undefined> {
  const guides = await getByIndex<Guide>('guides', 'studentId', studentId);
  return guides.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

/** Clases registradas después de la última guía. */
export function lessonsSince(guide: Guide | undefined, lessons: Lesson[]): number {
  if (!guide) return lessons.length;
  return lessons.filter((l) => !guide.lessonIds.includes(l.id)).length;
}

export async function requestGuide(studentId: string): Promise<Guide> {
  const [student, lessons] = await Promise.all([getStudent(studentId), listLessons(studentId)]);
  if (!student) throw new Error('El alumno no existe.');
  if (lessons.length === 0) throw new Error('Apunta al menos una clase para pedir ideas.');
  const draft = await provider.generate(student, lessons);
  if (draft.items.length === 0) {
    throw new Error('Aún hay poco que ordenar. Apunta qué le costó o qué le resultó fácil en alguna clase.');
  }
  return saveDraft(student, lessons, draft);
}

/** Modo «Mago de Oz»: texto para pegar en Claude. */
export async function manualRequest(studentId: string): Promise<string> {
  const [student, lessons, previous] = await Promise.all([
    getStudent(studentId),
    listLessons(studentId),
    latestGuide(studentId),
  ]);
  if (!student) throw new Error('El alumno no existe.');
  if (lessons.length === 0) throw new Error('Apunta al menos una clase para pedir ideas.');
  return buildRequest(student, lessons, previous);
}

/** Modo «Mago de Oz»: guarda como guía la respuesta pegada de Claude. */
export async function saveManualGuide(studentId: string, raw: string): Promise<Guide> {
  const draft = parseResponse(raw);
  const [student, lessons] = await Promise.all([getStudent(studentId), listLessons(studentId)]);
  if (!student) throw new Error('El alumno no existe.');
  return saveDraft(student, lessons, draft);
}

async function saveDraft(student: Student, lessons: Lesson[], draft: GuideDraft): Promise<Guide> {
  const studentId = student.id;
  const guide: Guide = {
    id: newId(),
    studentId,
    createdAt: new Date().toISOString(),
    origin: draft.origin,
    lessonIds: lessons.map((l) => l.id),
    items: draft.items.map((i) => ({ ...i, id: newId(), status: 'pendiente' })),
    sample: student.sample || undefined,
  };
  await putMany([{ store: 'guides', value: guide }]);
  return guide;
}

export type GuideItemChange = Partial<Pick<GuideItem, 'status' | 'editedText'>>;

export async function updateGuideItem(guideId: string, itemId: string, change: GuideItemChange): Promise<Guide> {
  const guide = await getOne<Guide>('guides', guideId);
  if (!guide) throw new Error('La guía ya no existe.');
  const updated: Guide = {
    ...guide,
    items: guide.items.map((i) => (i.id === itemId ? { ...i, ...change } : i)),
  };
  await putMany([{ store: 'guides', value: updated }]);
  return updated;
}

/** Texto final de una propuesta: el editado por la profesora, si lo hay. */
export const itemText = (i: GuideItem) => i.editedText ?? i.text;

/** Propuestas aceptadas de la última guía, para tenerlas a mano en la clase. */
export async function acceptedItems(studentId: string): Promise<GuideItem[]> {
  const guide = await latestGuide(studentId);
  return guide?.items.filter((i) => i.status === 'aceptada') ?? [];
}

// --- Copia de seguridad ---

export async function exportBackup(): Promise<Backup> {
  const [students, lessons, guides] = await Promise.all([
    getAll<Student>('students'),
    getAll<Lesson>('lessons'),
    getAll<Guide>('guides'),
  ]);
  return { app: 'registro-clases', version: 2, exportedAt: new Date().toISOString(), students, lessons, guides };
}

/** Nombre del archivo de copia, sin guiones bajos. */
export function backupFileName(): string {
  return `Copia registro de clases ${today()}.json`;
}

export interface ImportResult {
  students: number;
  lessons: number;
  guides: number;
}

/**
 * Añade lo que haya en la copia. No borra nada de lo que ya hay:
 * si un alumno, una clase o una guía ya existe, se queda la versión de la copia.
 */
export async function importBackup(raw: string): Promise<ImportResult> {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error('El archivo no es una copia válida.');
  }
  if (!isBackup(data)) throw new Error('El archivo no es una copia de esta app.');
  const lessons = data.lessons.map(upgradeLesson);
  const guides = Array.isArray(data.guides) ? data.guides : [];
  await putMany([
    ...data.students.map((value) => ({ store: 'students' as const, value })),
    ...lessons.map((value) => ({ store: 'lessons' as const, value })),
    ...guides.map((value) => ({ store: 'guides' as const, value })),
  ]);
  return { students: data.students.length, lessons: lessons.length, guides: guides.length };
}

/** Convierte clases de la primera versión (qué se trabajó / qué queda pendiente). */
function upgradeLesson(l: Lesson & { worked?: string; pending?: string }): Lesson {
  if (typeof l.seen === 'string') return l;
  const { worked, pending, ...rest } = l;
  const note = [l.note, pending ? `Pendiente: ${pending}` : ''].filter(Boolean).join('\n');
  return { ...rest, seen: worked ?? '', hard: '', easy: '', note: note || undefined };
}

function isBackup(d: unknown): d is Omit<Backup, 'guides'> & { guides?: Guide[] } {
  if (!d || typeof d !== 'object') return false;
  const b = d as Partial<Backup>;
  return (
    b.app === 'registro-clases' &&
    Array.isArray(b.students) &&
    Array.isArray(b.lessons) &&
    b.students.every((s) => typeof s?.id === 'string' && typeof s?.alias === 'string') &&
    b.lessons.every(
      (l) => typeof l?.id === 'string' && typeof l?.studentId === 'string' && typeof l?.date === 'string',
    ) &&
    (b.guides === undefined ||
      (Array.isArray(b.guides) &&
        b.guides.every((g) => typeof g?.id === 'string' && typeof g?.studentId === 'string' && Array.isArray(g?.items))))
  );
}

// --- Alumnos de ejemplo ---

export async function hasSampleData(): Promise<boolean> {
  const students = await getAll<Student>('students');
  return students.some((s) => s.sample);
}

export async function loadSampleData(): Promise<void> {
  await removeSampleData();
  const { students, lessons } = buildSampleData(newId, today());
  await putMany([
    ...students.map((value) => ({ store: 'students' as const, value })),
    ...lessons.map((value) => ({ store: 'lessons' as const, value })),
  ]);
}

/** Quita solo lo marcado como ejemplo. Los datos reales no se tocan. */
export async function removeSampleData(): Promise<void> {
  const [students, lessons, guides] = await Promise.all([
    getAll<Student>('students'),
    getAll<Lesson>('lessons'),
    getAll<Guide>('guides'),
  ]);
  const sampleIds = new Set(students.filter((s) => s.sample).map((s) => s.id));
  await removeMany([
    ...[...sampleIds].map((id) => ({ store: 'students' as const, id })),
    ...lessons
      .filter((l) => l.sample || sampleIds.has(l.studentId))
      .map((l) => ({ store: 'lessons' as const, id: l.id })),
    ...guides
      .filter((g) => g.sample || sampleIds.has(g.studentId))
      .map((g) => ({ store: 'guides' as const, id: g.id })),
  ]);
}
