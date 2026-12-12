'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function QrScanner({ onScan }) {
  const scannedRef = useRef(false);
  const [facingMode, setFacingMode] = useState('environment'); // 'environment' = posteriore, 'user' = frontale
  const [camError, setCamError] = useState('');

  useEffect(() => {
    scannedRef.current = false;
    setCamError('');
    const html5Qr = new Html5Qrcode('qr-reader');
    let started = false;
    let cancelled = false;

    async function startCamera() {
      try {
        await html5Qr.start(
          { facingMode },
          { fps: 10, qrbox: { width: 230, height: 230 } },
          (decoded) => {
            if (scannedRef.current || cancelled) return;
            scannedRef.current = true;
            html5Qr.stop().catch(() => {});
            onScan(decoded);
          },
          () => {}
        );
        if (!cancelled) started = true;
        else html5Qr.stop().catch(() => {});
      } catch (err) {
        if (!cancelled) {
          setCamError('Consenti l’accesso alla fotocamera nelle impostazioni del browser.');
          console.error('Errore avvio fotocamera:', err);
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (started) {
        html5Qr.stop().catch(() => {});
      }
    };
  }, [facingMode, onScan]);

  return (
    <div className="stack" style={{ gap: 8 }}>
      <div id="qr-reader" style={{ width: '100%', borderRadius: 12, overflow: 'hidden', background: '#000' }} />

      {camError && (
        <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: 10, borderRadius: 10, fontSize: 13 }}>
          {camError}
        </div>
      )}

      <button
        type="button"
        onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
        className="btn-dark"
        style={{ width: '100%', padding: 12, fontSize: 15, fontWeight: 700, justifyContent: 'center' }}
      >
        🔄 {facingMode === 'environment' ? 'Camera: Retro (Tocca per Fronte)' : 'Camera: Fronte (Tocca per Retro)'}
      </button>
    </div>
  );
}
