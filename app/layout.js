import './globals.css';
import { headers } from 'next/headers';

export async function generateMetadata() {
  const h = await headers();
  const url = h.get('x-invoke-path') || h.get('referer') || '';
  const isP = url.includes('partner=1');

  return {
    title: isP ? 'GarfoClub Pro' : 'GarfoClub LX',
    description: 'O teu clube de vantagens nos restaurantes de Lisboa',
    icons: {
      icon: isP ? '/api/icon?p=1&v=4' : '/api/icon?p=0&v=4',
      apple: isP ? '/api/icon?p=1&v=4' : '/api/icon?p=0&v=4',
    },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#355245" />
      </head>
      <body>{children}</body>
    </html>
  );
}
