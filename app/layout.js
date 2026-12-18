import './globals.css';
import { installIcon, manifestIcons } from './installIcons.mjs';

export const metadata = {
  title: 'TheYep',
  description: 'TheYep - VIP Card & Digital Menu',
  icons: {
    icon: manifestIcons({}).map(({ src, ...icon }) => ({ url: src, ...icon })),
    apple: [{ url: installIcon(180), sizes: '180x180', type: 'image/png' }],
  },
  other: { google: 'notranslate' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" translate="no">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#234232" />
      </head>
      <body>{children}</body>
    </html>
  );
}
