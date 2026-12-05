import './globals.css';
import DynamicManifest from './DynamicManifest';

export const metadata = {
  title: 'GarfoClub LX - VIP Card Lisboa',
  description: 'O teu clube de vantagens nos restaurantes de Lisboa',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#355245" />
      </head>
      <body>
        <DynamicManifest />
        {children}
      </body>
    </html>
  );
}
