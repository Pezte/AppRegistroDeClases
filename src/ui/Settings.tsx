import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  backupFileName,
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

        <p className="footnote">Prototipo en pruebas. Usa siempre apodos, nunca nombres reales.</p>
      </main>
      <TabBar current="settings" />
    </>
  );
}
