import { useState, type FormEvent } from 'react';
import { createStudent } from '../core/repo';
import { TopBar } from './chrome';
import { go, paths } from './router';

/** Formulario de alta. Se usa en su propia pantalla y en la lista vacía. */
export function NewStudentForm({ autoFocus = false, submitLabel }: { autoFocus?: boolean; submitLabel: string }) {
  const [alias, setAlias] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const s = await createStudent(alias);
      // replace: al volver atrás desde la clase no se vuelve a este formulario.
      go(paths.lesson(s.id), true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se ha podido crear el alumno. Prueba otra vez.');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="form">
      <label className="field">
        <span className="field-label">¿Cómo lo llamarás aquí?</span>
        <input
          autoFocus={autoFocus}
          autoComplete="off"
          maxLength={40}
          value={alias}
          onChange={(e) => setAlias(e.target.value)}
          aria-describedby="alias-help"
        />
        <span id="alias-help" className="field-help">
          Un apodo que solo tú reconozcas, como «Colibrí» o «Faro». Nunca su nombre real, su edad ni otros datos.
        </span>
      </label>
      {error && <p className="notice notice-error">{error}</p>}
      <button className="btn btn-primary" disabled={busy || !alias.trim()}>
        {submitLabel}
      </button>
    </form>
  );
}

export function NewStudent() {
  return (
    <>
      <TopBar title="Nuevo alumno" back />
      <main className="page" style={{ paddingBottom: 32 }}>
        <NewStudentForm autoFocus submitLabel="Crear y apuntar su clase" />
      </main>
    </>
  );
}
