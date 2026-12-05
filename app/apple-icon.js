import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#F6F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="180" height="180" viewBox="0 0 512 512">
          <path d="M350 135 H185 L125 195 V335 L185 395 H335 L395 335 V265 H295" fill="none" stroke="#355245" strokeWidth="46" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M180 220 V300 H225" fill="none" stroke="#739686" strokeWidth="26" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M250 220 L305 300 M305 220 L250 300" fill="none" stroke="#739686" strokeWidth="26" strokeLinecap="square" />
          <circle cx="385" cy="140" r="24" fill="#C06C52" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
