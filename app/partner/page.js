'use client';
import { useEffect, useState } from 'react';
import Home from '../page';

export default function PartnerPage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    localStorage.removeItem('garfo_client_id');
    localStorage.removeItem('garfo_client_name');
    if (!window.location.search.includes('partner=1')) {
      window.history.replaceState(null, '', '/partner?partner=1');
    }
    setReady(true);
  }, []);

  return ready ? <Home /> : null;
}
