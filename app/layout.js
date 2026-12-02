import Script from 'next/script';

export const metadata = {
  title: 'GarfoClub LX - Fidelity Card Lisboa',
  description: 'O teu clube de vantagens nos melhores restaurantes de Lisboa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#355245" />
      </head>
      <body className="bg-[#F6F7F4] text-[#1C2420] select-none antialiased">
        <Script src="https://tailwindcss.com" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
