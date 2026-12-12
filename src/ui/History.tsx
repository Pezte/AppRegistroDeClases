import { useEffect, useState } from 'react';
import { deleteLesson, getStudent, latestGuide, lessonsSince, listLessons } from '../core/repo';
import type { Guide, Lesson, Student } from '../core/types';
import { Fab, Icon, LessonStaff, RestArt, TopBar } from './chrome';
import { longDate, relativeDay, slotsText } from './format';
import { GuidePanel } from './GuidePanel';
import { Missing } from './LessonForm';
import { paths } from './router';

type Tab = 'guia' | 'historial';

/** Ficha del alumno: selector entre la guía y el historial de clases. */
export function History({ studentId, saved }: { studentId: string; saved?: boolean }) {
  const [student, setStudent] = useState<Student | null | undefined>(undefined);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [guide, setGuide] = useState<Guide | undefined>();
  const [tab, setTab] = useState<Tab>('guia');

  const load = () =>
    Promise.all([getStudent(studentId), listLessons(studentId), latestGuide(studentId)]).then(([s, l, g]) => {
      setStudent(s ?? null);
      setLessons(l);
      setGuide(g);
    });
  useEffect(() => {
    load();
  }, [studentId]);

  const remove = async (lesson: Lesson) => {
    if (!confirm(`¿Borrar la clase del ${longDate(lesson.date)}? No se podrá recuperar.`)) return;
    await deleteLesson(lesson.id);
    load();
  };

  if (student === undefined) return null;
  if (student === null) return <Missing />;

  const summary =
    lessons.length === 0
      ? 'Aún no tiene clases apuntadas.'
      : `${lessons.length} ${lessons.length === 1 ? 'clase' : 'clases'} apuntadas. La última, ${relativeDay(lessons[0].date)}.`;

  return (
    <>
      <TopBar title={student.alias} back>
        <p className="muted">{summary}</p>
        <a className="schedule-line" href={paths.studentSchedule(studentId)}>
          <Icon name="metronome" />
          <span>{student.slots?.length ? slotsText(student.slots) : 'Añadir su día y hora de clase'}</span>
          <Icon name="chevron" />
        </a>
        {lessons.length > 0 && (
          <div className="staff-wrap">
            <LessonStaff count={lessons.length} />
          </div>
        )}
      </TopBar>
      <main className="page">
        {saved && <p className="notice notice-ok" role="status">Clase guardada. Ya puedes pedir ideas para la próxima.</p>}

        <div className="seg" role="tablist" aria-label="Contenido de la ficha">
          <button role="tab" id="tab-guia" aria-selected={tab === 'guia'} aria-controls="panel" onClick={() => setTab('guia')}>
            Guía
          </button>
          <button
            role="tab"
            id="tab-historial"
            aria-selected={tab === 'historial'}
            aria-controls="panel"
            onClick={() => setTab('historial')}
          >
            Historial
          </button>
        </div>

        <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'guia' ? (
            <GuidePanel
              studentId={studentId}
              guide={guide}
              lessonCount={lessons.length}
              newLessons={lessonsSince(guide, lessons)}
              onChange={setGuide}
            />
          ) : (
            <>
              {lessons.length === 0 && (
                <div className="rest-empty">
                  <RestArt />
                  <p className="hint">Aún no hay clases apuntadas.</p>
                </div>
              )}
              <ol className="timeline">
                {lessons.map((l) => (
                  <li key={l.id} className="entry">
                    <div className="entry-head">
                      <span className="entry-date">{longDate(l.date)}</span>
                      <button
                        className="link link-quiet"
                        onClick={() => remove(l)}
                        aria-label={`Borrar la clase del ${longDate(l.date)}`}
                      >
                        Borrar
                      </button>
                    </div>
                    <dl>
                      <dt>Trabajó</dt>
                      <dd>{l.seen}</dd>
                      {l.hard && (
                        <>
                          <dt>Le costó</dt>
                          <dd>{l.hard}</dd>
                        </>
                      )}
                      {l.easy && (
                        <>
                          <dt>Le resultó fácil</dt>
                          <dd>{l.easy}</dd>
                        </>
                      )}
                      {l.note && (
                        <>
                          <dt>Algo más</dt>
                          <dd>{l.note}</dd>
                        </>
                      )}
                    </dl>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </main>
      <Fab href={paths.lesson(studentId)} label="Apuntar clase" />
    </>
  );
}
