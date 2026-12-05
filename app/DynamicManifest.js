'use client';
import { useEffect } from 'react';

export default function DynamicManifest() {
  useEffect(() => {
    const isPartner = window.location.search.includes('partner=1');
    const icon = isPartner ? '/api/icon?p=1&v=3' : '/api/icon?p=0&v=3';
    document.title = isPartner ? 'GarfoClub Pro' : 'GarfoClub LX';

    ['icon', 'apple-touch-icon'].forEach((rel) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = icon;
    });
  }, []);
  return null;
}
