// Navegación por la dirección (#/...). Así funciona el botón "atrás" del teléfono.
import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'new-student' }
  | { name: 'lesson'; id: string; date?: string }
  | { name: 'week'; monday?: string }
  | { name: 'occurrence'; id: string; slot: string; date: string }
  | { name: 'schedule'; id?: string }
  | { name: 'history'; id: string; saved?: boolean }
  | { name: 'settings' };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'nuevo') return { name: 'new-student' };
  if (parts[0] === 'ajustes') return { name: 'settings' };
  if (parts[0] === 'semana') {
    if (parts[1] === 'clase' && parts[2] && parts[3] && parts[4]) {
      return { name: 'occurrence', id: parts[2], slot: parts[3], date: parts[4] };
    }
    return { name: 'week', monday: /^\d{4}-\d{2}-\d{2}$/.test(parts[1] ?? '') ? parts[1] : undefined };
  }
  if (parts[0] === 'horario') return { name: 'schedule' };
  if (parts[0] === 'alumno' && parts[1]) {
    if (parts[2] === 'clase') {
      const date = /^\d{4}-\d{2}-\d{2}$/.test(parts[3] ?? '') ? parts[3] : undefined;
      return { name: 'lesson', id: parts[1], date };
    }
    if (parts[2] === 'horario') return { name: 'schedule', id: parts[1] };
    return { name: 'history', id: parts[1], saved: parts[2] === 'guardada' };
  }
  return { name: 'home' };
}

export const paths = {
  home: '#/',
  newStudent: '#/nuevo',
  settings: '#/ajustes',
  week: '#/semana',
  weekOf: (monday: string) => `#/semana/${monday}`,
  occurrence: (id: string, slot: string, date: string) => `#/semana/clase/${id}/${slot}/${date}`,
  schedule: '#/horario',
  lesson: (id: string, date?: string) => `#/alumno/${id}/clase${date ? `/${date}` : ''}`,
  studentSchedule: (id: string) => `#/alumno/${id}/horario`,
  history: (id: string) => `#/alumno/${id}`,
  saved: (id: string) => `#/alumno/${id}/guardada`,
};

export function go(path: string, replace = false) {
  if (replace) location.replace(path);
  else location.hash = path;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
