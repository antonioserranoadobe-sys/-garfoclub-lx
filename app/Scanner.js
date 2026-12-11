'use client';
import React, { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function QrScanner({ onScan }) {
  const scannedRef = useRef(false);

  useEffect(() => {
    scannedRef.current = false;
    const html5Qr = new Html5Qrcode('qr-reader');
    let started = false;

    async function startBackCamera() {
      try {
        const cameras = await Html5Qrcode.getCameras();
        let cameraConfig = { facingMode: 'environment' };

        if (Array.isArray(cameras) && cameras.length > 0) {
          // Cerca l'obiettivo posteriore (evitando ultra-wide se c'è la principale)
          const backCam =
            cameras.find((c) => /back|rear|environment|posteriore|traseira/i.test(c.label) && !/ultra|wide|tele/i.test(c.label)) ||
            cameras.find((c) => /back|rear|environment|posteriore|traseira/i.test(c.label)) ||
            cameras[cameras.length - 1];

          if (backCam?.id) {
            cameraConfig = backCam.id;
          }
        }

        await html5Qr.start(
          cameraConfig,
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decoded) => {
            if (scannedRef.current) return;
            scannedRef.current = true;
            html5Qr.stop().catch(() => {});
            onScan(decoded);
          },
          () => {}
        );
        started = true;
      } catch (err) {
        console.error('Errore avvio fotocamera posteriore:', err);
      }
    }

    startBackCamera();

    return () => {
      if (started) {
        html5Qr.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return <div id="qr-reader" style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }} />;
}
