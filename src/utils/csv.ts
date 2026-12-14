import { TimeLogEntry } from '@/types/ojt';
import { calculateShiftMinutes, formatMinutesAsDecimal } from '@/utils/time';

const CSV_HEADERS = [
  'id',
  'date',
  'morningEnabled',
  'morningStart',
  'morningEnd',
  'afternoonEnabled',
  'afternoonStart',
  'afternoonEnd',
  'minutesRendered',
  'hoursRendered',
  'notes',
];

function escapeCsvValue(value: string | number | boolean | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportLogsToCsv(logs: TimeLogEntry[], username: string): void {
  const rows = logs.map((log) =>
    [
      log.id,
      log.date,
      log.morningEnabled,
      log.morningStart,
      log.morningEnd,
      log.afternoonEnabled,
      log.afternoonStart,
      log.afternoonEnd,
      log.minutesRendered,
      formatMinutesAsDecimal(log.minutesRendered),
      log.notes ?? '',
    ]
      .map(escapeCsvValue)
      .join(',')
  );

  const csvContent = [CSV_HEADERS.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const today = new Date().toLocaleDateString('en-CA');
  const safeName = username.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'ojt';
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `shiftly-${safeName}-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export function parseCsvToLogs(csvText: string): TimeLogEntry[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    throw new Error('CSV file has no log rows.');
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const colIndex = (name: string) => headers.indexOf(name);

  const dateIdx = colIndex('date');
  if (dateIdx === -1) {
    throw new Error('Invalid shiftly CSV format: missing "date" column.');
  }

  const parsedEntries: TimeLogEntry[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const date = cols[dateIdx]?.trim();
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;

    const id = cols[colIndex('id')]?.trim() || crypto.randomUUID();
    const morningEnabled =
      (cols[colIndex('morningEnabled')]?.trim().toLowerCase() ?? 'true') !==
      'false';
    const morningStart = cols[colIndex('morningStart')]?.trim() || '08:00';
    const morningEnd = cols[colIndex('morningEnd')]?.trim() || '12:00';
    const afternoonEnabled =
      (cols[colIndex('afternoonEnabled')]?.trim().toLowerCase() ?? 'true') !==
      'false';
    const afternoonStart = cols[colIndex('afternoonStart')]?.trim() || '13:00';
    const afternoonEnd = cols[colIndex('afternoonEnd')]?.trim() || '17:00';

    const rawMinutes = Number(cols[colIndex('minutesRendered')]);
    const minutesRendered =
      !Number.isNaN(rawMinutes) && rawMinutes > 0
        ? rawMinutes
        : calculateShiftMinutes({
            morningEnabled,
            morningStart,
            morningEnd,
            afternoonEnabled,
            afternoonStart,
            afternoonEnd,
          });

    if (minutesRendered <= 0) continue;

    const notes = cols[colIndex('notes')]?.trim();

    parsedEntries.push({
      id,
      date,
      morningEnabled,
      morningStart,
      morningEnd,
      afternoonEnabled,
      afternoonStart,
      afternoonEnd,
      minutesRendered,
      notes: notes || undefined,
    });
  }

  return parsedEntries;
}