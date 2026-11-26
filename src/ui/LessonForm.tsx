import { useEffect, useState, type FormEvent } from 'react';
import { acceptedItems, addLesson, getStudent, itemText, listLessons, today } from '../core/repo';
import type { GuideItem, Lesson, Student } from '../core/types';
import { TopBar } from './chrome';
import { relativeDay } from './format';
import { go, paths } from './router';

export function LessonForm({ studentId, initialDate }: { studentId: string; initialDate?: string }) {
  const [student, setStudent] = useState<Student | null | undefined>(undefined);
  const [last, setLast] = useState<Lesson | undefined>();
  const [plan, setPlan] = useState<GuideItem[]>([]);
  const [date, setDate] = useState(initialDate && initialDate <= today() ? initialDate : today());
  const [seen, setSeen] = useState('');
  const [hard, setHard] = useState('');
  const [easy, setEasy] = useState('');
  const [note, setNote] = useState('');
  const [showNote, setShowNote] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([getStudent(studentId), listLessons(studentId), acceptedItems(studentId)]).then(
      ([s, lessons, accepted]) => {
        setStudent(s ?? null);
        setLast(lessons[0]);
        setPlan(accepted);
      },
    );
  }, [studentId]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await addLesson({ studentId, date, seen, hard, easy, note });
      go(paths.saved(studentId), true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se ha podido guardar la clase. Prueba otra vez.');
      setBusy(false);
    }
  };

  if (student === undefined) return null;
  if (student === null) return <Missing />;

  return (
    <>
      <TopBar title={`Clase con ${student.alias}`} back={{ href: paths.history(studentId), label: student.alias }} />
      <main className="page" style={{ paddingBottom: 32 }}>
        {plan.length > 0 ? (
          <aside className="previous">
            <span className="previous-label">Para esta clase te propusiste</span>
            <ul className="previous-list">
              {plan.map((i) => (
                <li key={i.id}>{itemText(i)}</li>
              ))}
            </ul>
          </aside>
        ) : (
          last?.hard && (
            <aside className="previous">
              <span className="previous-label">En la última clase le costó, {relativeDay(last.date)}</span>
              <p>{last.hard}</p>
            </aside>
          )
        )}

        <form onSubmit={submit} className="form">
          <label className="field">
            <span className="field-label">¿Qué trabajó hoy?</span>
            <textarea rows={2} value={seen} onChange={(e) => setSeen(e.target.value)} />
          </label>

          <label className="field">
            <span className="field-label">¿Qué le costó?</span>
            <textarea rows={2} value={hard} onChange={(e) => setHard(e.target.value)} />
          </label>

          <label className="field">
            <span className="field-label">¿Qué le resultó fácil?</span>
            <textarea rows={2} value={easy} onChange={(e) => setEasy(e.target.value)} />
          </label>

          {showNote ? (
            <label className="field">
              <span className="field-label">Algo más que quieras recordar <span className="optional">opcional</span></span>
              <textarea rows={2} autoFocus value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
          ) : (
            <button type="button" className="link" onClick={() => setShowNote(true)}>
              Añadir algo más
            </button>
          )}

          <label className="field field-inline">
            <span className="field-label">Día de la clase</span>
            <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} required />
          </label>

          {error && <p className="notice notice-error">{error}</p>}
          <button className="btn btn-primary" disabled={busy || !seen.trim()}>
            Guardar la clase
          </button>
        </form>
      </main>
    </>
  );
}

export function Missing() {
  return (
    <>
      <TopBar title="Alumno no encontrado" back />
      <main className="page">
        <p>No encontramos a este alumno en tu teléfono. Puede que se haya borrado.</p>
      </main>
    </>
  );
}
