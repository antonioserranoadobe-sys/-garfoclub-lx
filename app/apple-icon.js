import { ImageResponse } from 'next/og';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{
        width: '100%', height: '100%', background: '#739686',
        border: '20px solid #355245', borderRadius: 110,
        display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
      }}>
        <span style={{ color: '#F6F7F4', fontSize: 220, fontWeight: 900, letterSpacing: -8 }}>LX</span>
        <div style={{
          position: 'absolute', top: 105, right: 105, width: 46, height: 46,
          background: '#C06C52', borderRadius: '0 50% 50% 50%', transform: 'rotate(45deg)'
        }} />
      </div>
    ),
    { ...size }
  );
}
