'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function QrScanner({ onScan }) {
  const scannedRef = useRef(false);
  const onScanRef = useRef(onScan);
  const [facingMode, setFacingMode] = useState('environment');
  const [camError, setCamError] = useState('');
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    scannedRef.current = false;
    setCamError('');
    let html5Qr = null;
    let isRunning = false;
    let cancelled = false;

    async function startCamera() {
      try {
        const el = document.getElementById('qr-reader');
        if (!el) return;
        html5Qr = new Html5Qrcode('qr-reader');

        await html5Qr.start(
          { facingMode },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decoded) => {
            if (scannedRef.current || cancelled) return;
            scannedRef.current = true;
            const cleanCode = String(decoded || '').trim();
            if (html5Qr && isRunning) {
              isRunning = false;
              html5Qr
                .stop()
                .then(() => {
                  try { html5Qr.clear(); } catch {}
                })
                .catch(() => {})
                .finally(() => {
                  if (onScanRef.current) onScanRef.current(cleanCode);
                });
            } else if (onScanRef.current) {
              onScanRef.current(cleanCode);
            }
          },
          () => {}
        );

        if (cancelled) {
          try {
            await html5Qr.stop();
            html5Qr.clear();
          } catch {}
        } else {
          isRunning = true;
        }
      } catch (err) {
        if (!cancelled) {
          setCamError('Consenti la fotocamera su Chrome iPhone oppure inserisci il codice QR qui sotto.');
        }
      }
    }

    const timer = setTimeout(startCamera, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (html5Qr && isRunning) {
        isRunning = false;
        html5Qr
          .stop()
          .then(() => {
            try { html5Qr.clear(); } catch {}
          })
          .catch(() => {});
      }
    };
  }, [facingMode]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const clean = manualCode.trim();
    if (!clean) return;
    if (onScanRef.current) onScanRef.current(clean);
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div
        id="qr-reader"
        style={{ width: '100%', minHeight: 240, borderRadius: 12, overflow: 'hidden', background: '#000' }}
      />

      {camError && (
        <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: 10, borderRadius: 10, fontSize: 13 }}>
          {camError}
        </div>
      )}

      <button
        type="button"
        onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
        className="btn-dark"
        style={{ width: '100%', padding: 12, fontSize: 14, fontWeight: 700, justifyContent: 'center' }}
      >
        🔄 {facingMode === 'environment' ? 'Camera: Retro (Tocca per Fronte)' : 'Camera: Fronte (Tocca per Retro)'}
      </button>

      <form onSubmit={handleManualSubmit} style={{ display: 'flex', gap: 6 }}>
        <input
          type="text"
          placeholder="Oppure scrivi codice QR (es. GC-...)"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          style={{ flex: 1, marginTop: 0, fontSize: 14 }}
        />
        <button type="submit" className="btn-qr" style={{ padding: '0 14px', whiteSpace: 'nowrap' }}>
          OK
        </button>
      </form>
    </div>
  );
}
