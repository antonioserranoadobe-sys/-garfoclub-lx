'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Home from '../../page';

export default function WhiteLabelPage() {
  const { id } = useParams();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (id && !window.location.search.includes('r=')) {
      const name = new URLSearchParams(window.location.search).get('name') || '';
      const q = name ? `?r=${id}&name=${encodeURIComponent(name)}` : `?r=${id}`;
      window.history.replaceState(null, '', `/r/${id}${q}`);
    }
    setReady(true);
  }, [id]);

  return ready ? <Home /> : null;
}
