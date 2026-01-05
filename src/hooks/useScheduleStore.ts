import { useState, useCallback, useEffect } from 'react';
import { Employee, Shift, WeekSchedule, ScheduleState, EMPLOYEE_COLORS } from '@/types/schedule';
import { getWeekStart, generateId, getWeekDates } from '@/lib/schedule-utils';
import { addDays, format, parseISO } from 'date-fns';

const STORAGE_KEY = 'schedule-maker-data';

const initialState: ScheduleState = {
  employees: [],
  schedules: [],
  currentWeekStart: getWeekStart(new Date()),
};

function loadFromStorage(): ScheduleState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        ...initialState,
        ...parsed,
        currentWeekStart: getWeekStart(new Date()),
      };
    }
  } catch (e) {
    console.error('Failed to load schedule data:', e);
  }
  return initialState;
}

function saveToStorage(state: ScheduleState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save schedule data:', e);
  }
}

export function useScheduleStore() {
  const [state, setState] = useState<ScheduleState>(loadFromStorage);

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  // Employee operations
  const addEmployee = useCallback((employee: Omit<Employee, 'id' | 'color'>) => {
    setState(prev => {
      const colorIndex = prev.employees.length % EMPLOYEE_COLORS.length;
      const newEmployee: Employee = {
        ...employee,
        id: generateId(),
        color: EMPLOYEE_COLORS[colorIndex],
      };
      return { ...prev, employees: [...prev.employees, newEmployee] };
    });
  }, []);

  const updateEmployee = useCallback((id: string, updates: Partial<Omit<Employee, 'id'>>) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.map(e => 
        e.id === id ? { ...e, ...updates } : e
      ),
    }));
  }, []);

  const deleteEmployee = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      employees: prev.employees.filter(e => e.id !== id),
      schedules: prev.schedules.map(s => ({
        ...s,
        shifts: s.shifts.filter(shift => shift.employeeId !== id),
      })),
    }));
  }, []);

  // Schedule operations
  const getCurrentSchedule = useCallback((): WeekSchedule | undefined => {
    return state.schedules.find(s => s.weekStartDate === state.currentWeekStart);
  }, [state.schedules, state.currentWeekStart]);

  const getOrCreateSchedule = useCallback((weekStart: string): WeekSchedule => {
    const existing = state.schedules.find(s => s.weekStartDate === weekStart);
    if (existing) return existing;

    const weekEnd = format(addDays(parseISO(weekStart), 6), 'yyyy-MM-dd');
    const newSchedule: WeekSchedule = {
      id: generateId(),
      weekStartDate: weekStart,
      weekEndDate: weekEnd,
      shifts: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      schedules: [...prev.schedules, newSchedule],
    }));

    return newSchedule;
  }, [state.schedules]);

  // Shift operations
  const addShift = useCallback((shift: Omit<Shift, 'id'>) => {
    const weekStart = state.currentWeekStart;
    
    setState(prev => {
      const scheduleIndex = prev.schedules.findIndex(s => s.weekStartDate === weekStart);
      const newShift: Shift = { ...shift, id: generateId() };
      
      if (scheduleIndex === -1) {
        const weekEnd = format(addDays(parseISO(weekStart), 6), 'yyyy-MM-dd');
        const newSchedule: WeekSchedule = {
          id: generateId(),
          weekStartDate: weekStart,
          weekEndDate: weekEnd,
          shifts: [newShift],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, schedules: [...prev.schedules, newSchedule] };
      }

      const updatedSchedules = [...prev.schedules];
      updatedSchedules[scheduleIndex] = {
        ...updatedSchedules[scheduleIndex],
        shifts: [...updatedSchedules[scheduleIndex].shifts, newShift],
        updatedAt: new Date().toISOString(),
      };

      return { ...prev, schedules: updatedSchedules };
    });
  }, [state.currentWeekStart]);

  const updateShift = useCallback((shiftId: string, updates: Partial<Omit<Shift, 'id'>>) => {
    setState(prev => ({
      ...prev,
      schedules: prev.schedules.map(schedule => ({
        ...schedule,
        shifts: schedule.shifts.map(shift =>
          shift.id === shiftId ? { ...shift, ...updates } : shift
        ),
        updatedAt: schedule.shifts.some(s => s.id === shiftId) 
          ? new Date().toISOString() 
          : schedule.updatedAt,
      })),
    }));
  }, []);

  const deleteShift = useCallback((shiftId: string) => {
    setState(prev => ({
      ...prev,
      schedules: prev.schedules.map(schedule => ({
        ...schedule,
        shifts: schedule.shifts.filter(s => s.id !== shiftId),
        updatedAt: schedule.shifts.some(s => s.id === shiftId)
          ? new Date().toISOString()
          : schedule.updatedAt,
      })),
    }));
  }, []);

  // Week navigation
  const setCurrentWeek = useCallback((weekStart: string) => {
    setState(prev => ({ ...prev, currentWeekStart: weekStart }));
  }, []);

  const goToPreviousWeek = useCallback(() => {
    setState(prev => {
      const current = parseISO(prev.currentWeekStart);
      const previous = addDays(current, -7);
      return { ...prev, currentWeekStart: format(previous, 'yyyy-MM-dd') };
    });
  }, []);

  const goToNextWeek = useCallback(() => {
    setState(prev => {
      const current = parseISO(prev.currentWeekStart);
      const next = addDays(current, 7);
      return { ...prev, currentWeekStart: format(next, 'yyyy-MM-dd') };
    });
  }, []);

  const goToCurrentWeek = useCallback(() => {
    setState(prev => ({ ...prev, currentWeekStart: getWeekStart(new Date()) }));
  }, []);

  // Copy previous week
  const copyPreviousWeek = useCallback((options: {
    copyAll?: boolean;
    selectedEmployeeIds?: string[];
    copyTimes?: boolean;
  } = { copyAll: true, copyTimes: true }) => {
    const prevWeekStart = format(addDays(parseISO(state.currentWeekStart), -7), 'yyyy-MM-dd');
    const prevSchedule = state.schedules.find(s => s.weekStartDate === prevWeekStart);
    
    if (!prevSchedule) return false;

    const weekDates = getWeekDates(state.currentWeekStart);
    const prevWeekDates = getWeekDates(prevWeekStart);
    
    const shiftsToFilter = options.copyAll 
      ? prevSchedule.shifts
      : prevSchedule.shifts.filter(s => options.selectedEmployeeIds?.includes(s.employeeId));

    const newShifts: Shift[] = shiftsToFilter.map(shift => {
      const dayIndex = prevWeekDates.indexOf(shift.date);
      return {
        ...shift,
        id: generateId(),
        date: weekDates[dayIndex],
        startTime: options.copyTimes ? shift.startTime : '09:00',
        endTime: options.copyTimes ? shift.endTime : '17:00',
      };
    });

    setState(prev => {
      const existingIndex = prev.schedules.findIndex(s => s.weekStartDate === state.currentWeekStart);
      const weekEnd = format(addDays(parseISO(state.currentWeekStart), 6), 'yyyy-MM-dd');

      if (existingIndex === -1) {
        const newSchedule: WeekSchedule = {
          id: generateId(),
          weekStartDate: state.currentWeekStart,
          weekEndDate: weekEnd,
          shifts: newShifts,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, schedules: [...prev.schedules, newSchedule] };
      }

      const updatedSchedules = [...prev.schedules];
      updatedSchedules[existingIndex] = {
        ...updatedSchedules[existingIndex],
        shifts: [...updatedSchedules[existingIndex].shifts, ...newShifts],
        updatedAt: new Date().toISOString(),
      };

      return { ...prev, schedules: updatedSchedules };
    });

    return true;
  }, [state.currentWeekStart, state.schedules]);

  const getPreviousWeekSchedule = useCallback(() => {
    const prevWeekStart = format(addDays(parseISO(state.currentWeekStart), -7), 'yyyy-MM-dd');
    return state.schedules.find(s => s.weekStartDate === prevWeekStart);
  }, [state.currentWeekStart, state.schedules]);

  const getShiftsForWeek = useCallback((weekStart: string): Shift[] => {
    const schedule = state.schedules.find(s => s.weekStartDate === weekStart);
    return schedule?.shifts || [];
  }, [state.schedules]);

  return {
    employees: state.employees,
    currentWeekStart: state.currentWeekStart,
    currentSchedule: getCurrentSchedule(),
    shifts: getShiftsForWeek(state.currentWeekStart),
    
    // Employee operations
    addEmployee,
    updateEmployee,
    deleteEmployee,
    
    // Shift operations
    addShift,
    updateShift,
    deleteShift,
    
    // Week navigation
    setCurrentWeek,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    
    // Copy operations
    copyPreviousWeek,
    getPreviousWeekSchedule,
    
    // Helpers
    getOrCreateSchedule,
    getShiftsForWeek,
  };
}
