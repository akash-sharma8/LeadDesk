import './globals.css';
import NextAuthProvider from '@/app/providers';

export const metadata = {
  title: 'LeadDesk Mini - Capture & Convert High-Value Leads',
  description: 'A premium lead capture product built with Next.js and MongoDB. Accelerate your business growth in real-time.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <NextAuthProvider>
          {children}
        </NextAuthProvider>
      </body>
    </html>
  );
}
