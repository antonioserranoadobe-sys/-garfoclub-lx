'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Home from '../../page';

export default function WhiteLabelPage() {
  const { id } = useParams();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (id) {
      const params = new URLSearchParams(window.location.search);
      params.set('r', String(id));
      window.history.replaceState(null, '', `/r/${encodeURIComponent(id)}?${params.toString()}${window.location.hash}`);
    }
    setReady(true);
  }, [id]);

  return ready ? <Home /> : null;
}
