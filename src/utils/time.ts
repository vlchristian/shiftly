import { DayOfWeek, ShiftSchedule } from '@/types/ojt';

const DAY_INDEX_MAP: Record<number, DayOfWeek> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

export function timeToMinutes(time: string): number {
  if (!time) return 0;
  const [hours, minutes] = time.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function calculateShiftMinutes(params: {
  morningEnabled: boolean;
  morningStart: string;
  morningEnd: string;
  afternoonEnabled: boolean;
  afternoonStart: string;
  afternoonEnd: string;
}): number {
  const morning = params.morningEnabled
    ? Math.max(0, timeToMinutes(params.morningEnd) - timeToMinutes(params.morningStart))
    : 0;
  const afternoon = params.afternoonEnabled
    ? Math.max(0, timeToMinutes(params.afternoonEnd) - timeToMinutes(params.afternoonStart))
    : 0;

  return morning + afternoon;
}

export function formatMinutesAsTimer(totalMinutes: number): string {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(clamped / 60);
  const minutes = clamped % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function formatMinutesAsDecimal(totalMinutes: number): string {
  return (Math.max(0, totalMinutes) / 60).toFixed(2);
}

export function estimateFinishDate(
  remainingMinutes: number,
  shift: ShiftSchedule,
  workingDays: DayOfWeek[]
): string {
  if (remainingMinutes <= 0) return 'Completed!';
  if (workingDays.length === 0) return 'Set working days';

  const dailyMinutes = calculateShiftMinutes({
    morningEnabled: true,
    morningStart: shift.morningStart,
    morningEnd: shift.morningEnd,
    afternoonEnabled: true,
    afternoonStart: shift.afternoonStart,
    afternoonEnd: shift.afternoonEnd,
  });

  if (dailyMinutes <= 0) return 'Set shift hours';

  const shiftsNeeded = Math.ceil(remainingMinutes / dailyMinutes);
  const cursor = new Date();
  let counted = 0;
  let safety = 0;

  while (counted < shiftsNeeded && safety < 1500) {
    cursor.setDate(cursor.getDate() + 1);
    const dayName = DAY_INDEX_MAP[cursor.getDay()];
    if (workingDays.includes(dayName)) {
      counted++;
    }
    safety++;
  }

  return cursor.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}