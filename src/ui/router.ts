// Navegación por la dirección (#/...). Así funciona el botón "atrás" del teléfono.
import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'new-student' }
  | { name: 'lesson'; id: string }
  | { name: 'history'; id: string; saved?: boolean }
  | { name: 'settings' };

export function parse(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts[0] === 'nuevo') return { name: 'new-student' };
  if (parts[0] === 'ajustes') return { name: 'settings' };
  if (parts[0] === 'alumno' && parts[1]) {
    if (parts[2] === 'clase') return { name: 'lesson', id: parts[1] };
    return { name: 'history', id: parts[1], saved: parts[2] === 'guardada' };
  }
  return { name: 'home' };
}

export const paths = {
  home: '#/',
  newStudent: '#/nuevo',
  settings: '#/ajustes',
  lesson: (id: string) => `#/alumno/${id}/clase`,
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
