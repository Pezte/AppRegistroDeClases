import { useEffect, useMemo, useState } from 'react';
import { hasSampleData, listStudents, loadSampleData, removeSampleData, type StudentSummary } from '../core/repo';
import { Avatar, Fab, Icon, KeyboardArt, NotesDecor, TabBar, TopBar } from './chrome';
import { NewStudentForm } from './NewStudent';
import { relativeDay } from './format';
import { paths } from './router';

function capitalize(s: string) {
  return s.charAt(0).toLocaleUpperCase('es') + s.slice(1);
}

function meta(s: StudentSummary) {
  if (!s.lastLesson) return 'Aún no tiene clases apuntadas.';
  const when = capitalize(relativeDay(s.lastLesson.date));
  const hard = s.lastLesson.hard.trim().replace(/[.]+$/, '');
  return hard ? `${when}. Le costó: ${hard.charAt(0).toLocaleLowerCase('es')}${hard.slice(1)}.` : `${when}.`;
}

export function Home() {
  const [students, setStudents] = useState<StudentSummary[] | null>(null);
  const [sample, setSample] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [list, hasSample] = await Promise.all([listStudents(), hasSampleData()]);
      setStudents(list);
      setSample(hasSample);
    } catch {
      setError('No se han podido abrir tus datos. Cierra la app y vuelve a abrirla.');
    }
  };
  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('es');
    if (!students || !q) return students ?? [];
    return students.filter((s) => s.alias.toLocaleLowerCase('es').includes(q));
  }, [students, query]);

  const withSample = async () => {
    await loadSampleData();
    load();
  };
  const withoutSample = async () => {
    await removeSampleData();
    load();
  };

  const hasStudents = !!students && students.length > 0;

  return (
    <>
      <TopBar title="Alumnos">
        {hasStudents && (
          <label className="search">
            <span className="visually-hidden">Buscar alumno</span>
            <input type="search" placeholder="Buscar alumno" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        )}
      </TopBar>

      <main className="page page-flush">
        {error && <p className="notice notice-error" style={{ margin: '0 16px' }}>{error}</p>}

        {sample && (
          <p className="banner">
            <span>Estás viendo alumnos de ejemplo.</span>
            <button className="link link-inline" onClick={withoutSample}>Quitar</button>
          </p>
        )}

        {students && students.length === 0 && (
          <section className="first" aria-labelledby="first-title">
            <div className="hero">
              <KeyboardArt />
              <p className="hero-title">Sigue el camino de cada alumno, clase a clase</p>
              <p className="hero-text">
                Apunta en un momento qué trabajó, qué le costó y qué le resultó fácil. Con eso te propondremos ideas para su próxima clase.
              </p>
            </div>
            <h2 id="first-title">Empieza por un alumno</h2>
            <p className="muted">Después apuntarás cómo fue su primera clase.</p>
            <NewStudentForm submitLabel="Crear y apuntar su primera clase" />
            <p className="first-alt">
              ¿Prefieres verla antes por dentro?{' '}
              <button className="link link-inline" onClick={withSample}>
                Prueba con tres alumnos de ejemplo
              </button>
            </p>
          </section>
        )}

        {hasStudents && (
          <ul className="list">
            {visible.map((s) => (
              <li key={s.id}>
                <a className="row" href={paths.history(s.id)}>
                  <Avatar alias={s.alias} />
                  <span className="row-body">
                    <span className="row-title">{s.alias}</span>
                    <span className="row-meta">{meta(s)}</span>
                    {s.pendingCount > 0 && (
                      <span className="badge">
                        {s.pendingCount === 1 ? '1 propuesta por revisar' : `${s.pendingCount} propuestas por revisar`}
                      </span>
                    )}
                  </span>
                  <span className="row-chev"><Icon name="chevron" /></span>
                </a>
              </li>
            ))}
            {visible.length === 0 && <li className="hint" style={{ padding: 16 }}>No hay ningún alumno con ese nombre.</li>}
          </ul>
        )}
        {hasStudents && <NotesDecor />}
      </main>

      {hasStudents && <Fab href={paths.newStudent} label="Nuevo alumno" overTabBar />}
      <TabBar current="home" />
    </>
  );
}
