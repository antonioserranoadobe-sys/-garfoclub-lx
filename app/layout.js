import './globals.css';
import logoIcon from './ab82eec1-7da6-48ed-981c-d8a567b70988_2A113AC6-63F5-472D-BF59-D8FE62AA3F0C.jpeg';

export const metadata = {
  title: 'TheYep',
  description: 'TheYep - VIP Card & Digital Menu',
  icons: { icon: logoIcon.src, apple: logoIcon.src },
  other: { google: 'notranslate' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt" translate="no">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#234232" />
      </head>
      <body>{children}</body>
    </html>
  );
}
