import { useState } from 'react';
import { itemText, manualRequest, requestGuide, saveManualGuide, updateGuideItem } from '../core/repo';
import type { Guide, GuideItem, GuideItemKind } from '../core/types';
import { Icon, RestArt, type IconName } from './chrome';
import { relativeDay } from './format';

const KIND: Record<GuideItemKind, { label: string; icon: IconName }> = {
  mejorar: { label: 'Para reforzar', icon: 'crescendo' },
  aprovechar: { label: 'Su punto fuerte', icon: 'star' },
  clase: { label: 'Idea para la próxima clase', icon: 'note' },
};

interface Props {
  studentId: string;
  guide: Guide | undefined;
  lessonCount: number;
  newLessons: number;
  onChange: (g: Guide) => void;
}

export function GuidePanel({ studentId, guide, lessonCount, newLessons, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ask = async () => {
    setBusy(true);
    setError('');
    try {
      onChange(await requestGuide(studentId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se ha podido preparar la guía. Prueba otra vez.');
    } finally {
      setBusy(false);
    }
  };

  const [manual, setManual] = useState(false);
  const canAsk = lessonCount > 0 && (!guide || newLessons > 0);

  return (
    <section aria-label="Guía" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {guide && (
        <p className="disclaimer">
          {guide.origin === 'ejemplo'
            ? `Ejemplo de guía, ${relativeDay(guide.createdAt)}. No la ha escrito una IA: solo ordena lo que apuntaste.`
            : `Ideas de la IA a partir de tus clases, ${relativeDay(guide.createdAt)}. Tú decides cuáles te sirven.`}
        </p>
      )}

      {!guide && lessonCount === 0 && (
        <div className="rest-empty">
          <RestArt />
          <p className="hint">Aún no hay clases apuntadas. Cuando apuntes la primera, podrás pedir ideas para la siguiente.</p>
        </div>
      )}
      {!guide && lessonCount > 0 && (
        <p className="hint">
          A partir de lo que apuntas, la guía te propone qué reforzar, en qué apoyarte y cómo plantear la próxima clase. Tú decides qué te sirve.
        </p>
      )}

      {guide && (
        <ol className="proposals">
          {guide.items.map((item) => (
            <Proposal key={item.id} item={item} onChange={(c) => updateGuideItem(guide.id, item.id, c).then(onChange)} />
          ))}
        </ol>
      )}

      {error && <p className="notice notice-error">{error}</p>}

      {lessonCount > 0 && manual && (
        <ManualFlow
          studentId={studentId}
          onDone={(g) => {
            setManual(false);
            onChange(g);
          }}
          onCancel={() => setManual(false)}
        />
      )}

      {lessonCount > 0 && !manual && (
        <>
          {guide && newLessons > 0 && (
            <p className="hint">
              Has registrado {newLessons === 1 ? 'una clase' : `${newLessons} clases`} desde estas ideas.
            </p>
          )}
          {(canAsk || guide?.origin === 'ejemplo') && (
            <button className="btn btn-primary" onClick={() => setManual(true)}>
              {guide ? 'Pedir nuevas ideas a la IA' : 'Pedir ideas para la próxima clase'}
            </button>
          )}
          {canAsk && (
            <button className="link" style={{ alignSelf: 'center' }} onClick={ask} disabled={busy} aria-busy={busy}>
              {busy ? 'Preparando el ejemplo' : 'Ver un ejemplo de guía'}
            </button>
          )}
        </>
      )}
    </section>
  );
}

/** Modo «Mago de Oz»: enviar la petición y pegar la respuesta de Claude. */
function ManualFlow({
  studentId,
  onDone,
  onCancel,
}: {
  studentId: string;
  onDone: (g: Guide) => void;
  onCancel: () => void;
}) {
  const [sent, setSent] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (mode: 'share' | 'copy') => {
    setError('');
    try {
      const text = await manualRequest(studentId);
      if (mode === 'share' && navigator.share) {
        await navigator.share({ text });
        setSent('Consulta enviada. Cuando tengas la respuesta, pégala abajo.');
      } else {
        await navigator.clipboard.writeText(text);
        setSent('Consulta copiada. Pégala en Claude o en tu chat.');
      }
    } catch (err) {
      // Cerrar el menú de compartir no es un error.
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'No se ha podido preparar la consulta. Prueba otra vez.');
    }
  };

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      onDone(await saveManualGuide(studentId, answer));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se ha podido leer la respuesta.');
      setBusy(false);
    }
  };

  const canShare = typeof navigator !== 'undefined' && 'share' in navigator;

  return (
    <div className="card manual">
      <div className="manual-step">
        <span className="manual-num">1</span>
        <div>
          <p className="field-label">Envía la consulta</p>
          <p className="muted">Incluye sus clases apuntadas, solo con su apodo.</p>
          <div className="acts">
            {canShare && (
              <button className="act act-primary" onClick={() => send('share')}>
                <Icon name="upload" />
                Enviar
              </button>
            )}
            <button className={`act${canShare ? '' : ' act-primary'}`} onClick={() => send('copy')}>
              Copiar
            </button>
          </div>
          {sent && <p className="muted" role="status" style={{ marginTop: 6 }}>{sent}</p>}
        </div>
      </div>

      <div className="manual-step">
        <span className="manual-num">2</span>
        <label className="field" style={{ flex: 1 }}>
          <span className="field-label">Pega aquí la respuesta que recibas</span>
          <textarea rows={4} value={answer} onChange={(e) => setAnswer(e.target.value)} />
        </label>
      </div>

      {error && <p className="notice notice-error">{error}</p>}
      <div className="acts">
        <button className="act act-primary" onClick={save} disabled={busy || !answer.trim()}>
          <Icon name="check" />
          Ver las ideas
        </button>
        <button className="act" onClick={onCancel}>Cancelar</button>
      </div>
    </div>
  );
}

function Proposal({
  item,
  onChange,
}: {
  item: GuideItem;
  onChange: (c: { status?: GuideItem['status']; editedText?: string }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(itemText(item));
  const kind = KIND[item.kind];

  const save = () => {
    const text = draft.trim();
    if (!text) return;
    onChange({ editedText: text === item.text ? undefined : text, status: 'aceptada' });
    setEditing(false);
  };

  return (
    <li className={`prop prop-${item.status}`} data-kind={item.kind}>
      <span className={`tag tag-${item.kind}`}>
        <Icon name={kind.icon} />
        {kind.label}
      </span>

      {editing ? (
        <div className="field" style={{ marginTop: 6 }}>
          <label className="visually-hidden" htmlFor={`edit-${item.id}`}>Editar propuesta</label>
          <textarea id={`edit-${item.id}`} rows={3} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="acts">
            <button className="act act-primary" onClick={save} disabled={!draft.trim()}>
              <Icon name="check" />
              Guardar y aceptar
            </button>
            <button
              className="act"
              onClick={() => {
                setDraft(itemText(item));
                setEditing(false);
              }}
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="prop-text">{itemText(item)}</p>
          {item.editedText && <p className="prop-meta">Editada por ti</p>}
          <p className="prop-reason">{item.reason}</p>
          {item.source && <p className="prop-meta">Fuente: {item.source}</p>}

          {item.status === 'pendiente' ? (
            <div className="acts">
              <button className="act act-primary" onClick={() => onChange({ status: 'aceptada' })}>
                <Icon name="check" />
                Aceptar
              </button>
              <button className="act" onClick={() => setEditing(true)}>
                <Icon name="edit" />
                Editar
              </button>
              <button className="act" onClick={() => onChange({ status: 'descartada' })}>
                <Icon name="x" />
                Descartar
              </button>
            </div>
          ) : (
            <div className="acts acts-compact">
              <span className={`status status-${item.status}`}>
                <Icon name={item.status === 'aceptada' ? 'check' : 'x'} />
                {item.status === 'aceptada' ? 'Aceptada' : 'Descartada'}
              </span>
              {item.status === 'aceptada' && (
                <button className="act" onClick={() => setEditing(true)}>
                  <Icon name="edit" />
                  Editar
                </button>
              )}
              <button className="act" onClick={() => onChange({ status: 'pendiente' })}>
                <Icon name="undo" />
                Deshacer
              </button>
            </div>
          )}
        </>
      )}
    </li>
  );
}
