import { useEffect, useState, type FormEvent } from 'react';
import { changeOccurrence, getOccurrence, mondayOf, today, type WeekItem } from '../core/repo';
import { Avatar, Icon, TopBar } from './chrome';
import { capitalize, DAY_NAMES, longDate } from './format';
import { paths } from './router';

/** Una clase concreta de la semana: apuntarla, moverla o cancelarla solo esa semana. */
export function Occurrence({ studentId, slotId, baseDate }: { studentId: string; slotId: string; baseDate: string }) {
  const [item, setItem] = useState<WeekItem | null | undefined>(undefined);
  const [moving, setMoving] = useState(false);
  const [newDate, setNewDate] = useState(baseDate);
  const [newTime, setNewTime] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => getOccurrence(studentId, slotId, baseDate).then((it) => setItem(it ?? null));
  useEffect(() => {
    load();
  }, [studentId, slotId, baseDate]);

  if (item === undefined) return null;
  if (item === null) {
    return (
      <>
        <TopBar title="Clase no encontrada" back={{ href: paths.week, label: 'Calendario' }} />
        <main className="page">
          <p>Esta clase ya no está en el horario. Puede que se haya quitado.</p>
        </main>
      </>
    );
  }

  const { student, slot } = item;
  const now = today();
  const usual = `los ${DAY_NAMES[slot.weekday - 1]} a las ${slot.time}`;
  const changed = item.cancelled || !!item.movedFrom;

  const apply = async (change: Parameters<typeof changeOccurrence>[3], done: string) => {
    setError('');
    try {
      await changeOccurrence(studentId, slotId, baseDate, change);
      await load();
      setMoving(false);
      setMessage(done);
    } catch (err) {
      setMessage('');
      setError(err instanceof Error ? err.message : 'No se ha podido guardar el cambio.');
    }
  };

  const move = (e: FormEvent) => {
    e.preventDefault();
    if (!newDate || !newTime) return setError('Elige el nuevo día y la nueva hora.');
    if (newDate === baseDate && newTime === slot.time) return setError('Es su día y su hora de siempre. Elige otros.');
    apply({ moveTo: { date: newDate, time: newTime } }, `Movida al ${longDate(newDate)} a las ${newTime}, solo esta vez.`);
  };

  const openMove = () => {
    setNewDate(item.date);
    setNewTime(item.time);
    setError('');
    setMoving(true);
  };

  return (
    <>
      <TopBar title={student.alias} back={{ href: paths.weekOf(mondayOf(baseDate)), label: 'Calendario' }} />
      <main className="page">
        {message && (
          <p className="notice notice-ok" role="status">
            {message}
          </p>
        )}

        <div className={`card occ-card${item.cancelled ? ' occ-cancelled' : ''}`}>
          <Avatar alias={student.alias} />
          <div>
            <p className="occ-when">
              {capitalize(longDate(item.date))}, {item.time}
            </p>
            <p className="muted">
              {item.cancelled
                ? 'Cancelada esta semana.'
                : item.movedFrom
                  ? `Movida solo esta vez. Tocaba el ${longDate(item.movedFrom)} a las ${slot.time}.`
                  : `Clase fija: ${usual}.`}
            </p>
          </div>
        </div>

        {!item.cancelled && (
          <ul className="group group-flat">
            {item.date <= now &&
              (item.lesson ? (
                <li className="group-row group-row-static">
                  <span className="status status-aceptada">
                    <Icon name="check" />
                    Clase apuntada
                  </span>
                </li>
              ) : (
                <li>
                  <a className="group-row" href={paths.lesson(student.id, item.date)}>
                    <Icon name="edit" />
                    <span>Apuntar cómo fue la clase</span>
                  </a>
                </li>
              ))}
            <li>
              <a className="group-row" href={paths.history(student.id)}>
                <Icon name="users" />
                <span>Ver su ficha</span>
              </a>
            </li>
          </ul>
        )}

        <section className="group-section" aria-labelledby="h-solo">
          <h2 id="h-solo" className="group-header occ-header">Solo esta semana</h2>
          {item.lesson ? (
            <p className="group-footer occ-footer">
              Esta clase ya está apuntada, así que no se puede mover ni cancelar. Su clase fija de {usual} sigue igual.
            </p>
          ) : moving ? (
            <form className="card schedule-form" onSubmit={move} noValidate>
              <label className="field field-inline">
                <span className="field-label">Nuevo día</span>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
              </label>
              <label className="field field-inline">
                <span className="field-label">Nueva hora</span>
                <input type="time" value={newTime} step={300} onChange={(e) => setNewTime(e.target.value)} required />
              </label>
              {error && <p className="notice notice-error">{error}</p>}
              <div className="acts">
                <button className="act act-primary" type="submit">
                  <Icon name="check" />
                  Mover la clase
                </button>
                <button className="act" type="button" onClick={() => setMoving(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <>
              <ul className="group group-flat">
                {changed && (
                  <li>
                    <button
                      className="group-row"
                      onClick={() => apply(null, `Vuelve a su horario de siempre: ${usual}.`)}
                    >
                      <Icon name="undo" />
                      <span>Volver a su horario de siempre</span>
                    </button>
                  </li>
                )}
                <li>
                  <button className="group-row" onClick={openMove}>
                    <Icon name="calendar" />
                    <span>{item.movedFrom ? 'Moverla a otro día u hora' : 'Mover a otro día u hora'}</span>
                  </button>
                </li>
                {!item.cancelled && (
                  <li>
                    <button className="group-row group-row-danger" onClick={() => apply({}, 'Clase cancelada esta semana.')}>
                      <Icon name="x" />
                      <span>Cancelar esta clase</span>
                    </button>
                  </li>
                )}
              </ul>
              {error && <p className="notice notice-error">{error}</p>}
              <p className="group-footer occ-footer">
                El cambio solo afecta a esta semana. Su clase fija de {usual} sigue igual.
              </p>
            </>
          )}
        </section>
      </main>
    </>
  );
}
