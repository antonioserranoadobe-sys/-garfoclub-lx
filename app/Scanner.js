'use client';
import React, { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export function QrScanner({ onScan }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: 220 }, false);
    scanner.render((decoded) => {
      scanner.clear().catch(() => {});
      onScan(decoded);
    }, () => {});
    return () => { scanner.clear().catch(() => {}); };
  }, [onScan]);

  return <div id="qr-reader" style={{ width: '100%', borderRadius: 12, overflow: 'hidden' }} />;
}
