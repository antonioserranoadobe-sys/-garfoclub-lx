import './globals.css';

export const metadata = {
  title: 'GarfoClub LX - VIP Card Lisboa',
  description: 'O teu clube de vantagens nos restaurantes de Lisboa',
  manifest: '/manifest.json',
  icons: { icon: '/icon.svg', apple: '/icon.svg' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#355245" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="GarfoClub LX" />
      </head>
      <body>{children}</body>
    </html>
  );
}
