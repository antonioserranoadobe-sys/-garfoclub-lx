import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export async function GET(req) {
  const isP = new URL(req.url).searchParams.get('p') === '1';
  const bg = isP ? '#1C2420' : '#F6F7F4';
  const stroke = isP ? '#F6F7F4' : '#355245';

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="180" height="180" viewBox="0 0 512 512">
          <path d="M350 135 H185 L125 195 V335 L185 395 H335 L395 335 V265 H295" fill="none" stroke={stroke} strokeWidth="46" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M180 220 V300 H225" fill="none" stroke="#739686" strokeWidth="26" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M250 220 L305 300 M305 220 L250 300" fill="none" stroke="#739686" strokeWidth="26" strokeLinecap="square" />
          {isP ? <rect x="342" y="122" width="66" height="32" rx="16" fill="#C06C52" /> : <circle cx="385" cy="140" r="24" fill="#C06C52" />}
        </svg>
      </div>
    ),
    { width: 180, height: 180 }
  );
}
