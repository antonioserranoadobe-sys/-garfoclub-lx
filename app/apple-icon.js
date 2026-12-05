import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: '#F6F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 128, height: 128, borderTop: '16px solid #355245', borderLeft: '16px solid #355245', borderBottom: '16px solid #355245', borderRight: '16px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#355245', fontSize: 52, fontWeight: 900, letterSpacing: -2 }}>
          LX
        </div>
        <div style={{ width: 38, height: 16, background: '#355245', position: 'absolute', right: 26, top: 88 }} />
        <div style={{ width: 16, height: 38, background: '#355245', position: 'absolute', right: 26, top: 88 }} />
        <div style={{ width: 22, height: 22, borderRadius: 11, background: '#C06C52', position: 'absolute', top: 18, right: 18 }} />
      </div>
    ),
    { ...size }
  );
}
