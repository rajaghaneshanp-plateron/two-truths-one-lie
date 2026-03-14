import { useState, useEffect, useCallback } from 'react';

function parseHash(hash) {
  const h = hash.replace(/^#\/?/, '');
  if (h === '' || h === '/') return { page: 'home' };
  if (h === 'solo') return { page: 'solo' };
  if (h.startsWith('room/')) {
    const code = h.split('/')[1]?.toUpperCase();
    return { page: 'room', code };
  }
  return { page: 'home' };
}

export default function useHashRouter() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const handler = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const navigate = useCallback((hash) => {
    window.location.hash = hash;
  }, []);

  return { route, navigate };
}
