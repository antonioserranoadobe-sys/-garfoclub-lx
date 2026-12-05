'use client';
import { useEffect } from 'react';

export default function PartnerEntry() {
  useEffect(() => {
    document.title = 'TheYep PRO';
    window.location.replace('/?partner=1');
  }, []);
  return <div style={{ background: '#1C2420', height: '100vh' }} />;
}
