'use client';

import {
  formatMinutesAsDecimal,
  formatMinutesAsTimer,
} from '@/utils/time';

interface OjtTimerDialProps {
  targetMinutes: number;
  renderedMinutes: number;
  previewAddMinutes: number;
  estimatedFinish: string;
}

export default function OjtTimerDial({
  targetMinutes,
  renderedMinutes,
  previewAddMinutes,
  estimatedFinish,
}: OjtTimerDialProps) {
  const remainingMinutes = Math.max(0, targetMinutes - renderedMinutes);
  const afterLogRemaining = Math.max(0, remainingMinutes - previewAddMinutes);

  const remainingRatio =
    targetMinutes > 0 ? Math.min(1, remainingMinutes / targetMinutes) : 0;
  const afterLogRatio =
    targetMinutes > 0 ? Math.min(1, afterLogRemaining / targetMinutes) : 0;
  const percentComplete =
    targetMinutes > 0
      ? Math.min(100, (renderedMinutes / targetMinutes) * 100)
      : 0;

  // 60 rounded radial strands around the dial
  const totalStrands = 60;
  const strands = Array.from({ length: totalStrands }, (_, i) => i);

  // Number of strands still remaining (colored orange)
  // Clockwise from 12 o'clock: elapsed strands [0 .. uncoloredCount - 1] lose color
  const coloredStrandsCount = Math.ceil(remainingRatio * totalStrands);
  const uncoloredCount = totalStrands - coloredStrandsCount;

  // Strands that will turn uncolored once the current input is logged
  const afterLogColoredCount = Math.ceil(afterLogRatio * totalStrands);
  const afterLogUncoloredCount = totalStrands - afterLogColoredCount;

  const size = 280;
  const center = size / 2;

  return (
    <section className="flex h-full flex-col justify-between rounded-[2rem] border border-zinc-800 bg-zinc-950 p-6 text-white shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] sm:p-7">
      {/* Top Status Bar */}
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-2 uppercase tracking-widest text-zinc-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-orange-500" />
          OJT Countdown
        </span>
        <span className="rounded-full bg-zinc-900 px-3 py-1 font-extrabold tabular-nums text-orange-400">
          {percentComplete.toFixed(1)}% Done
        </span>
      </div>

      {/* Circular iPhone Dial with 60 Rounded Strands */}
      <div className="relative mx-auto my-4 flex h-[270px] w-[270px] items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
        >
          {strands.map((index) => {
            const angle = (index * 360) / totalStrands;
            const isMajor = index % 5 === 0;

            // Logged hours are uncolored; remaining hours stay orange
            const isUncolored = index < uncoloredCount;
            const willUncolorOnLog =
              !isUncolored &&
              previewAddMinutes > 0 &&
              index < afterLogUncoloredCount;

            let strokeColor = '#f97316'; // Vibrant orange for remaining strands
            let strokeOpacity = 1;

            if (isUncolored) {
              strokeColor = '#27272a'; // Uncolored dark zinc for logged hours
              strokeOpacity = 1;
            } else if (willUncolorOnLog) {
              strokeColor = '#f97316';
              strokeOpacity = 0.3; // Dimmed preview of strands about to be cleared
            }

            return (
              <line
                key={index}
                x1={center}
                y1={isMajor ? 10 : 14}
                x2={center}
                y2={30}
                stroke={strokeColor}
                strokeOpacity={strokeOpacity}
                strokeWidth={isMajor ? 4 : 3}
                strokeLinecap="round"
                transform={`rotate(${angle} ${center} ${center})`}
                style={
                  !isUncolored && !willUncolorOnLog
                    ? {
                        filter:
                          'drop-shadow(0 0 6px rgba(249, 115, 22, 0.35))',
                      }
                    : undefined
                }
                className="transition-all duration-300 ease-out"
              />
            );
          })}
        </svg>

        {/* Center iPhone Timer Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-zinc-400">
            Remaining
          </span>

          <div className="mt-1 font-[family-name:var(--font-nunito)] text-4xl font-black tracking-tight tabular-nums text-white">
            {formatMinutesAsTimer(remainingMinutes)}
          </div>

          {previewAddMinutes > 0 && remainingMinutes > 0 && (
            <span className="mt-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-orange-400">
              After log: {formatMinutesAsTimer(afterLogRemaining)}
            </span>
          )}

          {/* Estimated Finish Pill */}
          <div className="mt-3 flex items-center gap-1.5 rounded-full bg-zinc-900/90 px-3 py-1 text-xs font-semibold text-zinc-300">
            <svg
              className="h-3.5 w-3.5 text-orange-500"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2a7 7 0 0 0-7 7v4.29l-1.71 1.7A1 1 0 0 0 4 17h16a1 1 0 0 0 .71-1.71L19 13.29V9a7 7 0 0 0-7-7Zm0 20a3 3 0 0 0 2.83-2H9.17A3 3 0 0 0 12 22Z" />
            </svg>
            <span>{estimatedFinish}</span>
          </div>
        </div>
      </div>

      {/* Bottom Summary Strip */}
      <div className="grid grid-cols-3 divide-x divide-zinc-800 rounded-2xl bg-zinc-900/70 py-3 text-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Rendered
          </p>
          <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
            {formatMinutesAsDecimal(renderedMinutes)} hrs
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Remaining
          </p>
          <p className="mt-0.5 text-sm font-extrabold tabular-nums text-orange-400">
            {formatMinutesAsDecimal(remainingMinutes)} hrs
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
            Goal
          </p>
          <p className="mt-0.5 text-sm font-extrabold tabular-nums text-zinc-300">
            {formatMinutesAsDecimal(targetMinutes)} hrs
          </p>
        </div>
      </div>
    </section>
  );
}