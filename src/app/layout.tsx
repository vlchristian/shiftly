import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
  variable: '--font-nunito',
});

export const metadata: Metadata = {
  title: 'shiftly',
  description: 'Track your daily internship hours privately on your device.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="relative min-h-screen overflow-x-hidden bg-zinc-100/90 font-sans text-zinc-950 antialiased selection:bg-orange-500 selection:text-white">
        {/* Global Ambient Backdrop for Glass Refraction */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          {/* Subtle Dot Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px] opacity-65" />
          {/* Top-Left Soft Orange Glow */}
          <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-orange-400/15 blur-3xl" />
          {/* Center-Right Monochrome Cool Depth */}
          <div className="absolute right-0 top-1/3 h-[28rem] w-[28rem] rounded-full bg-zinc-300/40 blur-3xl" />
          {/* Bottom-Left Warm Accent */}
          <div className="absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-orange-300/15 blur-3xl" />
        </div>

        {children}
      </body>
    </html>
  );
}