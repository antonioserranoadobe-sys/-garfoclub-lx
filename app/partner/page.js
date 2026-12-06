'use client';
import { useEffect } from 'react';
import Home from '../page';

export default function PartnerPage() {
  useEffect(() => {
    if (!window.location.search.includes('partner=1')) {
      window.history.replaceState(null, '', '/partner?partner=1');
    }
  }, []);
  return <Home />;
}
