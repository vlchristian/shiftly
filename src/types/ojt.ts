export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export interface ShiftSchedule {
  morningStart: string;   // e.g., "08:00"
  morningEnd: string;     // e.g., "12:00"
  afternoonStart: string; // e.g., "13:00"
  afternoonEnd: string;   // e.g., "17:00"
}

export interface UserSetupConfig {
  username: string;
  targetHours: number;
  startDate: string;      // YYYY-MM-DD
  workingDays: DayOfWeek[];
  shift: ShiftSchedule;
  isOnboarded: boolean;
}

export interface TimeLogEntry {
  id: string;
  date: string;           // YYYY-MM-DD
  morningEnabled: boolean;
  morningStart: string;
  morningEnd: string;
  afternoonEnabled: boolean;
  afternoonStart: string;
  afternoonEnd: string;
  minutesRendered: number;
  notes?: string;
}