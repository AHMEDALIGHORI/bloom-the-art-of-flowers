import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BLOOM — The Art of Flowers | Let Your Feelings Bloom',
  description:
    'A cinematic luxury floral boutique experience. Every swipe unlocks a floral universe. Every scroll feels like a luxury floral commercial.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="bg-[#1C0B11] text-[#FFF8F1] font-sans antialiased selection:bg-[#ECA8BA]/30 selection:text-[#FFF8F1] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
