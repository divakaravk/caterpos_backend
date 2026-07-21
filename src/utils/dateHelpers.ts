import dayjs from 'dayjs';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';

dayjs.extend(isSameOrAfter);

export function formatDate(date: Date | string): string {
  return dayjs(date).format('DD MMM YYYY');
}

export function formatDateTime(date: Date | string): string {
  return dayjs(date).format('DD MMM YYYY, hh:mm A');
}

export function isToday(date: Date | string): boolean {
  return dayjs(date).isSame(dayjs(), 'day');
}

export function isTodayOrFuture(date: Date | string): boolean {
  return dayjs(date).isSameOrAfter(dayjs(), 'day');
}

export function daysUntil(date: Date | string): number {
  return dayjs(date).diff(dayjs(), 'day');
}

export function currentYearMonth(): string {
  return dayjs().format('YYYYMM');
}
