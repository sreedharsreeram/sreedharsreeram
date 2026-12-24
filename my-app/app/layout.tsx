import type { Metadata, Viewport } from 'next';
import { Arrival } from '@/components/Arrival';
import { Cardo, Castoro_Titling, Hanken_Grotesk } from 'next/font/google';
import { siteUrl } from '@/lib/url';
import './globals.css';

// Cardo: a book face drawn for classicists, with full Greek.
const cardo = Cardo({
  subsets: ['latin', 'greek'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cardo',
  display: 'swap',
});

// Castoro Titling: Roman capitals drawn for large lettering, used for the inscriptions.
const titling = Castoro_Titling({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-titling',
  display: 'swap',
});

// Hanken Grotesk: the face on Mochi's card, for the places on the work page so they match it.
const grotesk = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-grotesk',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Sreeram Sreedhar',
    template: '%s — Sreeram Sreedhar',
  },
  description:
    'Sreeram Sreedhar is a researcher at Supermemory, a full-stack developer at the AWS Cloud Innovation Center at ASU, and a photographer.',
  openGraph: {
    title: 'Sreeram Sreedhar',
    description: 'Researcher, photographer.',
    images: ['/images/portrait.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#F6F7F9',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cardo.variable} ${titling.variable} ${grotesk.variable}`}
      suppressHydrationWarning // the home page marks <html> before React loads, to hold back its intro
    >
      <body>
        {children}
        <Arrival />
      </body>
    </html>
  );
}
