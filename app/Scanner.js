'use client';
import React, { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function QrScanner({ onScan }) {
  const scannedRef = useRef(false);

  useEffect(() => {
    scannedRef.current = false;
    const html5Qr = new Html5Qrcode('qr-reader');
    let started = false;

    html5Qr
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decoded) => {
          if (scannedRef.current) return;
          scannedRef.current = true;
          html5Qr.stop().catch(() => {});
          onScan(decoded);
        },
        () => {}
      )
      .then(() => {
        started = true;
      })
      .catch((err) => {
        console.error('Errore avvio camera posteriore:', err);
      });

    return () => {
      if (started) {
        html5Qr.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return <div id="qr-reader" style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }} />;
}
