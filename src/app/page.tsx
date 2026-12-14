'use client';

import { useState } from 'react';
import SetupWizard from '@/components/onboarding/SetupWizard';

export default function LandingPage() {
  const [imgError, setImgError] = useState(false);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] [background-size:20px_20px] px-4 py-12">
      {/* 1. Rounded Bold Monochrome Title + Orange Accent */}
      <header
        style={{ animationDelay: '0ms' }}
        className="animate-fade-up mb-6 text-center"
      >
        <h1 className="font-[family-name:var(--font-nunito)] text-5xl font-black tracking-tight text-zinc-950 sm:text-6xl">
          shiftly<span className="text-orange-500">.</span>
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-zinc-500">
          Your personal, private OJT logbook
        </p>
      </header>

      {/* 2. Logo / Hero Image Placeholder */}
      <div
        style={{ animationDelay: '90ms' }}
        className="animate-fade-up mb-8 flex justify-center"
      >
        {!imgError ? (
          <img
            src="/images/shiftly-hero.png"
            alt="shiftly logo"
            onError={() => setImgError(true)}
            className="h-28 w-28 rounded-3xl object-contain transition-transform duration-300 hover:-translate-y-0.5 sm:h-32 sm:w-32"
          />
        ) : (
          <div className="group relative flex h-28 w-28 flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-2 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 sm:h-32 sm:w-32">
            <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-orange-500 transition-transform duration-300 group-hover:scale-125" />
            <span className="text-2xl grayscale transition duration-300 group-hover:grayscale-0">
              ⏱️
            </span>
            <span className="mt-1.5 text-[11px] font-bold leading-tight text-zinc-400">
              public/images/
              <br />
              shiftly-hero.png
            </span>
          </div>
        )}
      </div>

      {/* 3. Multi-Step Onboarding Card */}
      <div
        style={{ animationDelay: '180ms' }}
        className="animate-fade-up flex w-full justify-center"
      >
        <SetupWizard />
      </div>

      <footer
        style={{ animationDelay: '260ms' }}
        className="animate-fade-up mt-8 text-center text-xs font-medium text-zinc-400"
      >
        Stored locally in your browser • Zero account required
      </footer>
    </main>
  );
}