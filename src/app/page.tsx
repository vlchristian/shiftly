'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { UserSetupConfig } from '@/types/ojt';
import SetupWizard from '@/components/onboarding/SetupWizard';

function LandingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isEditing = searchParams.get('edit') === 'true';

  const { value: savedConfig, isLoaded } =
    useLocalStorage<UserSetupConfig | null>('shiftly_config', null);

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (savedConfig?.isOnboarded && !isEditing) {
      router.replace('/dashboard');
    }
  }, [isLoaded, savedConfig, isEditing, router]);

  const handleProfileDeleted = () => {
    router.replace('/');
  };

  if (!isLoaded || (savedConfig?.isOnboarded && !isEditing)) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4">
        <div className="animate-fade-up text-center">
          <h1 className="font-[family-name:var(--font-nunito)] text-5xl font-black tracking-tight text-zinc-950">
            shiftly<span className="text-orange-500">.</span>
          </h1>
          <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-zinc-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
            <span>Opening your tracker...</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      {/* Return Shortcut when Editing Existing Setup */}
      {isEditing && savedConfig?.isOnboarded && (
        <div className="animate-fade-up mb-4">
          <Link
            href="/dashboard"
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold text-zinc-700 shadow-sm transition hover:bg-white/90 hover:text-zinc-950"
          >
            ← Back to Dashboard
          </Link>
        </div>
      )}

      {/* 1. Rounded Bold Monochrome Title + Orange Accent */}
      <header
        style={{ animationDelay: '0ms' }}
        className="animate-fade-up mb-6 text-center"
      >
        <h1 className="font-[family-name:var(--font-nunito)] text-5xl font-black tracking-tight text-zinc-950 sm:text-6xl">
          shiftly<span className="text-orange-500">.</span>
        </h1>
      </header>

      {/* 3. Multi-Step Onboarding Card */}
      <div
        style={{ animationDelay: '180ms' }}
        className="animate-fade-up flex w-full justify-center"
      >
        <SetupWizard onProfileDeleted={handleProfileDeleted} />
      </div>

      <footer
        style={{ animationDelay: '260ms' }}
        className="animate-fade-up mt-8 text-center text-xs font-medium text-zinc-400"
      >
        Stored locally in your browser. No data is collected.
      </footer>
    </main>
  );
}

export default function LandingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-xs font-bold text-zinc-400">
          Loading shiftly...
        </main>
      }
    >
      <LandingContent />
    </Suspense>
  );
}