import { Job } from '../models/career.model';

export type Period = Pick<Job, 'startMonth' | 'endMonth'>;

export interface TimelinePosition {
  left: number;
  width: number;
}

const MONTH_NAMES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function toMonthIndex(date: string): number {
  const [year, month] = date.split('-').map(Number);
  return year * 12 + month - 1;
}

/** Counts the months in a period, including the first and the last. */
export function countMonths({ startMonth, endMonth }: Period): number {
  return toMonthIndex(endMonth) - toMonthIndex(startMonth) + 1;
}

/** Example: 41 becomes "3 años y 5 meses". */
export function formatDuration(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} ${years === 1 ? 'año' : 'años'}`);
  if (months) parts.push(`${months} ${months === 1 ? 'mes' : 'meses'}`);
  return parts.join(' y ') || '0 meses';
}

/** Example: "abr 2022 a oct 2024". */
export function formatPeriod({ startMonth, endMonth }: Period): string {
  return `${formatMonth(startMonth)} a ${formatMonth(endMonth)}`;
}

function formatMonth(date: string): string {
  const [year, month] = date.split('-');
  return `${MONTH_NAMES[Number(month) - 1]} ${year}`;
}

/** Places a period, in percentages, within the range covered by all periods. */
export function getTimelinePosition(period: Period, allPeriods: Period[]): TimelinePosition {
  const rangeStart = Math.min(...allPeriods.map(({ startMonth }) => toMonthIndex(startMonth)));
  const rangeEnd = Math.max(...allPeriods.map(({ endMonth }) => toMonthIndex(endMonth))) + 1;
  const percentPerMonth = 100 / (rangeEnd - rangeStart);
  return {
    left: (toMonthIndex(period.startMonth) - rangeStart) * percentPerMonth,
    width: countMonths(period) * percentPerMonth,
  };
}
