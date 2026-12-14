'use client';

import { useState } from 'react';
import SetupWizard from '@/components/onboarding/SetupWizard';

export default function LandingPage() {
  const [imgError, setImgError] = useState(false);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* 1. Rounded Bold Brand Title */}
      <header className="mb-6 text-center">
        <h1 className="font-[family-name:var(--font-nunito)] text-5xl font-black tracking-tight text-slate-900 sm:text-6xl">
          shiftly<span className="text-emerald-500">.</span>
        </h1>
        <p className="mt-1.5 text-sm font-semibold text-slate-500">
          Your personal, private OJT logbook
        </p>
      </header>

      {/* 2. Logo / Hero Image Placeholder (Update path in public/images/shiftly-hero.png) */}
      <div className="mb-8 flex justify-center">
        {!imgError ? (
          <img
            src="/images/shiftly-hero.png"
            alt="shiftly logo"
            onError={() => setImgError(true)}
            className="h-28 w-28 rounded-3xl object-contain shadow-sm sm:h-32 sm:w-32"
          />
        ) : (
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-300 bg-white/80 px-2 text-center shadow-sm sm:h-32 sm:w-32">
            <span className="text-2xl">⏱️</span>
            <span className="mt-1 text-[11px] font-bold leading-tight text-slate-400">
              public/images/
              <br />
              shiftly-hero.png
            </span>
          </div>
        )}
      </div>

      {/* 3. Multi-Step Onboarding Card */}
      <SetupWizard />

      <footer className="mt-8 text-center text-xs font-medium text-slate-400">
        Stored locally in your browser • Zero account required
      </footer>
    </main>
  );
}