import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: '#F6F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 116, height: 116, borderTop: '18px solid #355245', borderLeft: '18px solid #355245', borderBottom: '18px solid #355245', borderRight: '18px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#739686', fontSize: 44, fontWeight: 900, letterSpacing: -2 }}>
          LX
        </div>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: '#C06C52', position: 'absolute', top: 22, right: 22 }} />
      </div>
    ),
    { ...size }
  );
}
