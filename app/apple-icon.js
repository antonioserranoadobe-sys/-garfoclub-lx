import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', background: '#F6F7F4', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 112, height: 112, border: '16px solid #355245', borderRightColor: 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#739686', fontSize: 42, fontWeight: 900 }}>
          LX
        </div>
        <div style={{ width: 20, height: 20, borderRadius: 10, background: '#C06C52', position: 'absolute', top: 26, right: 26 }} />
      </div>
    ),
    { ...size }
  );
}
