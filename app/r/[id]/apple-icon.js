import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default async function Icon({ params }) {
  const { id } = await params;
  const clean = decodeURIComponent(id || 'TY').replace(/^wl-/, '').replace(/-\d+$/, '').replace(/[^a-zA-Z0-9]/g, ' ').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : clean.slice(0, 2).toUpperCase() || 'TY';

  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, background: '#234232', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        <div style={{ width: 132, height: 132, borderRadius: 32, border: '4px solid #739686', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F6F7F4', fontSize: 58, fontWeight: 900, letterSpacing: -2 }}>
          {initials}
        </div>
        <div style={{ width: 18, height: 18, borderRadius: 9, background: '#C06C52', position: 'absolute', top: 22, right: 22 }} />
      </div>
    ),
    { ...size }
  );
}
