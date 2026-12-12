import { useEffect, useState, type FormEvent } from 'react';
import { listStudents, setSlots, type StudentSummary } from '../core/repo';
import type { Slot } from '../core/types';
import { Icon, TopBar } from './chrome';
import { capitalize, DAY_NAMES, DAY_SHORT } from './format';
import { go, paths } from './router';

/**
 * Clases fijas de un alumno: día y hora que se repiten cada semana.
 * Con `studentId`, se abre desde su ficha. Sin él, desde la semana, y hay que elegir alumno.
 */
export function ScheduleEditor({ studentId }: { studentId?: string }) {
  const [students, setStudents] = useState<StudentSummary[] | null>(null);
  const [selected, setSelected] = useState(studentId ?? '');
  const [weekday, setWeekday] = useState(0);
  const [time, setTime] = useState('17:00');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    listStudents().then((list) => {
      setStudents(list.sort((a, b) => a.alias.localeCompare(b.alias, 'es')));
    });
  }, []);

  if (!students) return null;
  const student = students.find((s) => s.id === selected);
  const slots = student?.slots ?? [];
  const back = studentId
    ? { href: paths.history(studentId), label: student?.alias ?? 'Alumno' }
    : { href: paths.week, label: 'Calendario' };

  const save = async (next: Slot[] | Omit<Slot, 'id'>[], done: string) => {
    if (!student) return;
    setError('');
    try {
      const updated = await setSlots(student.id, next);
      setStudents(students.map((s) => (s.id === updated.id ? { ...s, slots: updated.slots } : s)));
      setMessage(done);
      return true;
    } catch (err) {
      setMessage('');
      setError(err instanceof Error ? err.message : 'No se ha podido guardar el horario.');
      return false;
    }
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    if (!student) return setError('Elige un alumno.');
    if (!weekday) return setError('Elige el día de la clase.');
    const ok = await save([...slots, { weekday, time }], `Añadida: ${DAY_NAMES[weekday - 1]} a las ${time}.`);
    if (ok && !studentId) go(paths.week);
    if (ok) setWeekday(0);
  };

  const remove = (slot: Slot) =>
    save(
      slots.filter((s) => s.id !== slot.id),
      `Quitada la clase del ${DAY_NAMES[slot.weekday - 1]} a las ${slot.time}.`,
    );

  return (
    <>
      <TopBar title={studentId && student ? `Horario de ${student.alias}` : 'Añadir clase fija'} back={back} />
      <main className="page">
        {students.length === 0 ? (
          <>
            <p className="hint">Primero añade un alumno. Después podrás poner su día y su hora de clase.</p>
            <a className="btn btn-primary" href={paths.newStudent}>
              Añadir alumno
            </a>
          </>
        ) : (
          <>
            {message && (
              <p className="notice notice-ok" role="status">
                {message}
              </p>
            )}

            {studentId && (
              <section aria-labelledby="h-fijas" className="schedule-current">
                <h2 id="h-fijas" className="field-label">Sus clases fijas</h2>
                {slots.length === 0 ? (
                  <p className="hint">Aún no tiene día ni hora de clase.</p>
                ) : (
                  <ul className="group group-flat">
                    {slots.map((s) => (
                      <li key={s.id} className="group-row group-row-static schedule-slot">
                        <span>
                          {capitalize(DAY_NAMES[s.weekday - 1])} a las {s.time}
                        </span>
                        <button
                          className="link link-quiet"
                          onClick={() => remove(s)}
                          aria-label={`Quitar la clase del ${DAY_NAMES[s.weekday - 1]} a las ${s.time}`}
                        >
                          Quitar
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <form className="card schedule-form" onSubmit={add} noValidate>
              <h2 className="field-label">{studentId ? 'Añadir otra clase fija' : 'Nueva clase fija'}</h2>

              {!studentId && (
                <label className="field">
                  <span className="field-label">Alumno</span>
                  <select value={selected} onChange={(e) => setSelected(e.target.value)} required>
                    <option value="" disabled>
                      Elige un alumno
                    </option>
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.alias}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <fieldset className="field days">
                <legend className="field-label">Día</legend>
                <div className="days-row">
                  {DAY_SHORT.map((short, i) => (
                    <label key={short} className="day-chip">
                      <input
                        type="radio"
                        name="weekday"
                        className="visually-hidden"
                        checked={weekday === i + 1}
                        onChange={() => setWeekday(i + 1)}
                      />
                      <span aria-hidden="true">{short}</span>
                      <span className="visually-hidden">{DAY_NAMES[i]}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="field field-inline">
                <span className="field-label">Hora</span>
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required step={300} />
              </label>

              <p className="field-help">Se repetirá cada semana. Puedes quitarla cuando quieras desde la ficha del alumno.</p>

              {error && <p className="notice notice-error">{error}</p>}
              <button className="btn btn-primary" type="submit">
                <Icon name="plus" />
                Añadir al horario
              </button>
            </form>
          </>
        )}
      </main>
    </>
  );
}
