export interface Employee {
  id: string;
  name: string;
  role?: string;
  department?: string;
  color: string;
}

export interface Shift {
  id: string;
  employeeId: string;
  date: string; // ISO date string
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  breakMinutes?: number;
}

export interface WeekSchedule {
  id: string;
  weekStartDate: string; // ISO date string (Monday)
  weekEndDate: string; // ISO date string (Sunday)
  shifts: Shift[];
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleState {
  employees: Employee[];
  schedules: WeekSchedule[];
  currentWeekStart: string;
}

export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday', 
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
] as const;

export type DayOfWeek = typeof DAYS_OF_WEEK[number];

export const EMPLOYEE_COLORS = [
  'hsl(180, 70%, 45%)', // Teal
  'hsl(220, 70%, 55%)', // Blue
  'hsl(340, 70%, 55%)', // Pink
  'hsl(280, 60%, 55%)', // Purple
  'hsl(25, 80%, 55%)',  // Orange
  'hsl(160, 60%, 45%)', // Green
  'hsl(45, 80%, 50%)',  // Yellow
  'hsl(0, 70%, 55%)',   // Red
];
