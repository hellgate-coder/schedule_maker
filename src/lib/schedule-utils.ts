import { addDays, format, startOfWeek, parseISO, differenceInMinutes, parse } from 'date-fns';
import { Shift, WeekSchedule, DAYS_OF_WEEK } from '@/types/schedule';

export function getWeekDates(weekStartDate: string): string[] {
  const start = parseISO(weekStartDate);
  return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'));
}

export function getWeekStart(date: Date = new Date()): string {
  const monday = startOfWeek(date, { weekStartsOn: 1 });
  return format(monday, 'yyyy-MM-dd');
}

export function formatWeekRange(weekStartDate: string): string {
  const start = parseISO(weekStartDate);
  const end = addDays(start, 6);
  return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
}

export function getDayName(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'EEEE');
}

export function formatShortDate(dateString: string): string {
  const date = parseISO(dateString);
  return format(date, 'EEE, MMM d');
}

export function calculateShiftHours(shift: Shift): number {
  const start = parse(shift.startTime, 'HH:mm', new Date());
  const end = parse(shift.endTime, 'HH:mm', new Date());
  let minutes = differenceInMinutes(end, start);
  if (minutes < 0) minutes += 24 * 60; // Handle overnight shifts
  const breakMinutes = shift.breakMinutes || 0;
  return Math.max(0, (minutes - breakMinutes) / 60);
}

export function calculateWeeklyHours(shifts: Shift[], employeeId: string): number {
  return shifts
    .filter(s => s.employeeId === employeeId)
    .reduce((total, shift) => total + calculateShiftHours(shift), 0);
}

export function hasTimeConflict(
  existingShifts: Shift[],
  newShift: Omit<Shift, 'id'>,
  excludeShiftId?: string
): boolean {
  const sameDayShifts = existingShifts.filter(
    s => s.employeeId === newShift.employeeId && 
         s.date === newShift.date && 
         s.id !== excludeShiftId
  );
  
  for (const existing of sameDayShifts) {
    const newStart = timeToMinutes(newShift.startTime);
    const newEnd = timeToMinutes(newShift.endTime);
    const existingStart = timeToMinutes(existing.startTime);
    const existingEnd = timeToMinutes(existing.endTime);
    
    if (newStart < existingEnd && newEnd > existingStart) {
      return true;
    }
  }
  
  return false;
}

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function getPreviousWeekStart(currentWeekStart: string): string {
  const current = parseISO(currentWeekStart);
  const previous = addDays(current, -7);
  return format(previous, 'yyyy-MM-dd');
}

export function getNextWeekStart(currentWeekStart: string): string {
  const current = parseISO(currentWeekStart);
  const next = addDays(current, 7);
  return format(next, 'yyyy-MM-dd');
}
