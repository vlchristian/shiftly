import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-nunito',
});

export const metadata: Metadata = {
  title: 'shiftly. — Personal OJT Hours Tracker',
  description: 'Track your daily internship hours privately on your device.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="min-h-screen bg-zinc-50 font-sans text-zinc-950 antialiased selection:bg-orange-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}