import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  backupFileName,
  countData,
  deleteAllData,
  exportBackup,
  hasSampleData,
  importBackup,
  loadSampleData,
  removeSampleData,
} from '../core/repo';
import { Icon, TabBar, TopBar } from './chrome';

type Message = { kind: 'ok' | 'error'; text: string } | null;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function summary(students: number, lessons: number, guides: number) {
  return `${count(students, 'alumno', 'alumnos')}, ${count(lessons, 'clase', 'clases')} y ${count(guides, 'guía', 'guías')}`;
}

export function Settings() {
  const [message, setMessage] = useState<Message>(null);
  const [sample, setSample] = useState(false);
  const [confirming, setConfirming] = useState<{ students: number; lessons: number; guides: number } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    hasSampleData().then(setSample);
  }, []);

  const download = async () => {
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = backupFileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({
      kind: 'ok',
      text: `Copia descargada: ${summary(data.students.length, data.lessons.length, data.guides.length)}. Guárdala en otro sitio, por si cambias de teléfono.`,
    });
  };

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const r = await importBackup(await file.text());
      setMessage({ kind: 'ok', text: `Copia recuperada: ${summary(r.students, r.lessons, r.guides)}.` });
      setSample(await hasSampleData());
    } catch (err) {
      setMessage({ kind: 'error', text: err instanceof Error ? err.message : 'No se ha podido leer la copia.' });
    }
  };

  const askDelete = async () => {
    setMessage(null);
    setConfirming(await countData());
  };

  const deleteAll = async () => {
    await deleteAllData();
    setConfirming(null);
    setSample(false);
    setMessage({ kind: 'ok', text: 'Listo. Se ha borrado todo lo que había en este teléfono.' });
    window.scrollTo(0, 0);
  };

  const toggleSample = async () => {
    if (sample) {
      await removeSampleData();
      setMessage({ kind: 'ok', text: 'Listo, ya no están los alumnos de ejemplo. Los tuyos siguen igual.' });
    } else {
      await loadSampleData();
      setMessage({ kind: 'ok', text: 'Ya tienes tres alumnos de ejemplo para curiosear.' });
    }
    setSample(!sample);
  };

  return (
    <>
      <TopBar title="Ajustes" />
      <main className="page page-flush">
        {message && (
          <p
            className={`notice ${message.kind === 'error' ? 'notice-error' : 'notice-ok'}`}
            role="status"
            style={{ margin: '0 16px' }}
          >
            {message.text}
          </p>
        )}

        <section className="group-section" aria-labelledby="g-copia">
          <h2 id="g-copia" className="group-header">Copia de seguridad</h2>
          <ul className="group">
            <li>
              <button className="group-row" onClick={download}>
                <Icon name="backup" />
                <span>Descargar copia</span>
              </button>
            </li>
            <li>
              <button className="group-row" onClick={() => fileInput.current?.click()}>
                <Icon name="upload" />
                <span>Recuperar una copia</span>
              </button>
            </li>
          </ul>
          <p className="group-footer">
            Todo lo que apuntas se guarda solo en este teléfono. Descarga una copia de vez en cuando y guárdala en otro sitio. Al recuperar una copia no se borra nada de lo que ya tienes.
          </p>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={upload} />
        </section>

        <section className="group-section" aria-labelledby="g-ejemplo">
          <h2 id="g-ejemplo" className="group-header">Alumnos de ejemplo</h2>
          <ul className="group">
            <li>
              <label className="group-row group-row-switch">
                <span>Mostrar alumnos de ejemplo</span>
                <input type="checkbox" role="switch" className="switch" checked={sample} onChange={toggleSample} />
              </label>
            </li>
          </ul>
          <p className="group-footer">Tres alumnos inventados para ver cómo funciona la app. Los tuyos no se tocan.</p>
        </section>

        <section className="group-section" aria-labelledby="g-privacidad">
          <h2 id="g-privacidad" className="group-header">Privacidad</h2>
          <ul className="group">
            <li className="group-row group-row-static">
              <span>
                <b>Qué se guarda</b>
                <span className="muted">
                  El apodo de cada alumno, lo que apuntas de sus clases, su horario y las ideas de la guía. Nunca nombres reales, fotos ni edades.
                </span>
              </span>
            </li>
            <li className="group-row group-row-static">
              <span>
                <b>Dónde se guarda</b>
                <span className="muted">
                  Solo en este teléfono. La app no tiene cuentas ni servidor, y no envía nada por su cuenta.
                </span>
              </span>
            </li>
            <li className="group-row group-row-static">
              <span>
                <b>Qué sale del teléfono</b>
                <span className="muted">
                  Solo la consulta para pedir ideas a la IA, cuando tú la envías. Lleva el apodo y las clases apuntadas, y pasa por el chat que elijas y por Claude.
                </span>
              </span>
            </li>
            <li className="group-row group-row-static">
              <span>
                <b>Las copias</b>
                <span className="muted">
                  El archivo de copia no va protegido con contraseña. Guárdalo en un sitio de confianza.
                </span>
              </span>
            </li>
          </ul>
          <p className="group-footer">
            Con alumnos reales, antes de usar la app hace falta el permiso de las familias y de la empresa.
          </p>
        </section>

        <section className="group-section" aria-labelledby="g-instalar">
          <h2 id="g-instalar" className="group-header">Instalar en el teléfono</h2>
          <ul className="group">
            <li className="group-row group-row-static">
              <span>
                <b>iPhone</b>
                <span className="muted">En Safari: Compartir, y luego Añadir a pantalla de inicio.</span>
              </span>
            </li>
            <li className="group-row group-row-static">
              <span>
                <b>Android</b>
                <span className="muted">En Chrome: menú, y luego Instalar aplicación.</span>
              </span>
            </li>
          </ul>
        </section>

        <section className="group-section" aria-labelledby="g-borrar">
          <h2 id="g-borrar" className="group-header">Borrar datos</h2>
          {confirming ? (
            <div className="card danger-card" role="alertdialog" aria-labelledby="borrar-titulo" aria-describedby="borrar-texto">
              <p id="borrar-titulo" className="field-label">¿Borrar todo?</p>
              <p id="borrar-texto" className="muted">
                {confirming.students + confirming.lessons + confirming.guides === 0
                  ? 'No hay nada guardado en este teléfono.'
                  : `Se borrarán ${summary(confirming.students, confirming.lessons, confirming.guides)} de este teléfono, con sus horarios. No se puede deshacer. Si quieres conservarlos, descarga antes una copia.`}
              </p>
              <div className="acts">
                {confirming.students + confirming.lessons + confirming.guides > 0 && (
                  <>
                    <button className="act" onClick={download}>
                      <Icon name="backup" />
                      Descargar copia
                    </button>
                    <button className="act act-danger" onClick={deleteAll}>
                      <Icon name="trash" />
                      Borrar todo
                    </button>
                  </>
                )}
                <button className="act" onClick={() => setConfirming(null)} autoFocus>
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <ul className="group">
              <li>
                <button className="group-row group-row-danger" onClick={askDelete}>
                  <Icon name="trash" />
                  <span>Borrar todos los datos</span>
                </button>
              </li>
            </ul>
          )}
          <p className="group-footer">
            Para cuando termine el piloto, cambies de teléfono o una familia retire su permiso.
          </p>
        </section>

        <p className="footnote">Prototipo en pruebas. Usa siempre apodos, nunca nombres reales.</p>
      </main>
      <TabBar current="settings" />
    </>
  );
}
