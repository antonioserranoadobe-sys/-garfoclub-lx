'use client';
import { useEffect } from 'react';

export default function DynamicManifest() {
  useEffect(() => {
    const isPartner = window.location.search.includes('partner=1');
    const icon = isPartner ? '/icon-partner.svg' : '/icon.svg';
    const title = isPartner ? 'GarfoClub Pro' : 'GarfoClub LX';

    document.title = title;

    const setLink = (rel, href) => {
      let el = document.querySelector(`link[rel="${rel}"]`);
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      el.href = href;
    };

    setLink('icon', icon);
    setLink('apple-touch-icon', icon);

    const manifest = {
      name: title,
      short_name: isPartner ? 'Garfo Pro' : 'GarfoClub',
      start_url: isPartner ? '/?partner=1' : '/',
      display: 'standalone',
      background_color: isPartner ? '#1C2420' : '#F6F7F4',
      theme_color: isPartner ? '#1C2420' : '#355245',
      icons: [{ src: icon, sizes: '512x512', type: 'image/svg+xml' }]
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
    setLink('manifest', URL.createObjectURL(blob));
  }, []);

  return null;
}
