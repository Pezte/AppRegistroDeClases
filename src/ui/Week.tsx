import { useEffect, useState } from 'react';
import { addDays, mondayOf, today, weekPlan, type WeekDay } from '../core/repo';
import { Avatar, Fab, Icon, MetronomeArt, NotesDecor, TabBar, TopBar } from './chrome';
import { dayTitle, longDate, weekRange } from './format';
import { paths } from './router';

/** La semana de la profesora: sus clases fijas, día a día, y cuáles ya apuntó. */
export function Week({ initialMonday }: { initialMonday?: string }) {
  const thisMonday = mondayOf(today());
  const [monday, setMondayState] = useState(initialMonday ? mondayOf(initialMonday) : thisMonday);
  // La semana queda en la dirección, para volver a ella desde el detalle de una clase.
  const setMonday = (m: string) => {
    setMondayState(m);
    window.history.replaceState(null, '', m === thisMonday ? paths.week : paths.weekOf(m));
  };
  const [days, setDays] = useState<WeekDay[] | null>(null);

  useEffect(() => {
    weekPlan(monday).then(setDays);
  }, [monday]);

  const now = today();
  const total = days?.reduce((n, d) => n + d.items.filter((i) => !i.cancelled).length, 0) ?? 0;
  const any = days?.some((d) => d.items.length > 0) ?? false;
  const name =
    monday === thisMonday
      ? 'Esta semana'
      : monday === addDays(thisMonday, 7)
        ? 'La semana que viene'
        : monday === addDays(thisMonday, -7)
          ? 'La semana pasada'
          : 'Semana';

  return (
    <>
      <TopBar title="Calendario">
        <div className="weeknav">
          <button className="weeknav-btn" onClick={() => setMonday(addDays(monday, -7))} aria-label="Semana anterior">
            <Icon name="back" />
          </button>
          <p className="weeknav-label" aria-live="polite">
            <b>{name}</b>
            <span>
              {weekRange(monday, addDays(monday, 6))}
              {days && ` · ${total} ${total === 1 ? 'clase' : 'clases'}`}
            </span>
          </p>
          <button className="weeknav-btn" onClick={() => setMonday(addDays(monday, 7))} aria-label="Semana siguiente">
            <Icon name="forward" />
          </button>
        </div>
        {monday !== thisMonday && (
          <button className="link weeknav-today" onClick={() => setMonday(thisMonday)}>
            Volver a esta semana
          </button>
        )}
      </TopBar>

      <main className="page page-flush">
        {days && !any && (
          <div className="empty-week">
            <MetronomeArt />
            <p className="hint">
              Aquí verás tus clases de la semana. Añade el día y la hora de cada alumno y se repetirán cada semana.
            </p>
            <a className="btn btn-primary" href={paths.schedule}>
              Añadir una clase fija
            </a>
          </div>
        )}

        {days
          ?.filter((d) => d.items.length > 0)
          .map((d) => (
            <section key={d.date} className="group-section" aria-labelledby={`dia-${d.date}`}>
              <h2 id={`dia-${d.date}`} className={`group-header day-head${d.date === now ? ' day-today' : ''}`}>
                {d.date === now ? `Hoy, ${dayTitle(d.date).toLocaleLowerCase('es')}` : dayTitle(d.date)}
              </h2>
              <ul className="group">
                {d.items.map((it) => (
                  <li key={`${it.slot.id} ${it.baseDate}`} className={`slot${it.cancelled ? ' slot-cancelled' : ''}`}>
                    <a className="slot-main" href={paths.occurrence(it.student.id, it.slot.id, it.baseDate)}>
                      <span className="slot-time">{it.time}</span>
                      <Avatar alias={it.student.alias} />
                      <span className="slot-body">
                        <span className="slot-name">{it.student.alias}</span>
                        {it.cancelled && <span className="slot-note">Cancelada esta semana</span>}
                        {it.movedFrom && (
                          <span className="slot-note">Movida, tocaba el {dayTitle(it.movedFrom).toLocaleLowerCase('es')}</span>
                        )}
                      </span>
                    </a>
                    {it.cancelled ? null : it.lesson ? (
                      <span className="status status-aceptada slot-state">
                        <Icon name="check" />
                        Apuntada
                      </span>
                    ) : it.date <= now ? (
                      <a
                        className="act slot-state"
                        href={paths.lesson(it.student.id, it.date)}
                        aria-label={`Apuntar la clase de ${it.student.alias} del ${longDate(it.date)}`}
                      >
                        Apuntar
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        {days && any && <NotesDecor />}
      </main>
      {days && any && <Fab href={paths.schedule} label="Añadir clase fija" overTabBar />}
      <TabBar current="week" />
    </>
  );
}
