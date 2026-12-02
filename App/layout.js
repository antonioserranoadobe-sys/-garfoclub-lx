export const metadata = {
  title: 'GarfoClub LX - Fidelity Card Lisboa',
  description: 'O teu clube de vantagens nos melhores restaurantes de Lisboa',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#111827" />
        <script src="https://tailwindcss.com"></script>
      </head>
      <body className="bg-gray-100 text-gray-900 select-none antialiased">
        {children}
      </body>
    </html>
  );
}
