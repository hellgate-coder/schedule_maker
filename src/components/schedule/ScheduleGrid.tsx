import { useState } from 'react';
import { Employee, Shift } from '@/types/schedule';
import { getWeekDates, formatShortDate, getDayName, calculateWeeklyHours } from '@/lib/schedule-utils';
import { ShiftCard } from './ShiftCard';
import { AddShiftDialog } from './AddShiftDialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { format, parseISO, isToday } from 'date-fns';
import { cn } from '@/lib/utils';

interface ScheduleGridProps {
  weekStart: string;
  employees: Employee[];
  shifts: Shift[];
  onAddShift: (shift: Omit<Shift, 'id'>) => void;
  onUpdateShift: (shiftId: string, updates: Partial<Omit<Shift, 'id'>>) => void;
  onDeleteShift: (shiftId: string) => void;
  viewMode: 'table' | 'cards';
}

export function ScheduleGrid({
  weekStart,
  employees,
  shifts,
  onAddShift,
  onUpdateShift,
  onDeleteShift,
  viewMode,
}: ScheduleGridProps) {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [editingShift, setEditingShift] = useState<Shift | undefined>();

  const weekDates = getWeekDates(weekStart);

  const getShiftsForCell = (employeeId: string, date: string) => {
    return shifts.filter(s => s.employeeId === employeeId && s.date === date);
  };

  const handleAddClick = (date: string) => {
    setSelectedDate(date);
    setEditingShift(undefined);
    setAddDialogOpen(true);
  };

  const handleEditShift = (shift: Shift) => {
    setSelectedDate(shift.date);
    setEditingShift(shift);
    setAddDialogOpen(true);
  };

  if (viewMode === 'cards') {
    return (
      <>
        <div className="space-y-4">
          {weekDates.map(date => {
            const dayShifts = shifts.filter(s => s.date === date);
            const isCurrentDay = isToday(parseISO(date));

            return (
              <div
                key={date}
                className={cn(
                  "rounded-lg border bg-card p-4 animate-fade-in",
                  isCurrentDay && "ring-2 ring-primary ring-offset-2"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {getDayName(date)}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {format(parseISO(date), 'MMM d')}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddClick(date)}
                    className="touch-target"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>

                {dayShifts.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic py-2">
                    No shifts scheduled
                  </p>
                ) : (
                  <div className="space-y-2">
                    {dayShifts.map(shift => {
                      const employee = employees.find(e => e.id === shift.employeeId);
                      if (!employee) return null;
                      return (
                        <ShiftCard
                          key={shift.id}
                          shift={shift}
                          employee={employee}
                          onEdit={() => handleEditShift(shift)}
                          onDelete={() => onDeleteShift(shift.id)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <AddShiftDialog
          open={addDialogOpen}
          onOpenChange={setAddDialogOpen}
          date={selectedDate}
          employees={employees}
          existingShifts={shifts}
          onAddShift={onAddShift}
          editingShift={editingShift}
          onUpdateShift={onUpdateShift}
        />
      </>
    );
  }

  // Table view
  return (
    <>
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="min-w-[800px]">
          <div className="schedule-grid rounded-lg overflow-hidden border" 
               style={{ gridTemplateColumns: `200px repeat(${weekDates.length}, 1fr)` }}>
            {/* Header row */}
            <div className="bg-schedule-header p-3 font-semibold text-foreground flex items-center">
              Employee
            </div>
            {weekDates.map(date => {
              const isCurrentDay = isToday(parseISO(date));
              return (
                <div
                  key={date}
                  className={cn(
                    "bg-schedule-header p-3 text-center",
                    isCurrentDay && "bg-schedule-today"
                  )}
                >
                  <div className="font-semibold text-foreground">
                    {format(parseISO(date), 'EEE')}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(parseISO(date), 'MMM d')}
                  </div>
                </div>
              );
            })}

            {/* Employee rows */}
            {employees.map(employee => (
              <>
                <div key={`${employee.id}-name`} className="schedule-cell flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: employee.color }}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{employee.name}</p>
                    {employee.role && (
                      <p className="text-xs text-muted-foreground truncate">{employee.role}</p>
                    )}
                    <p className="text-xs text-primary font-medium">
                      {calculateWeeklyHours(shifts, employee.id).toFixed(1)}h
                    </p>
                  </div>
                </div>

                {weekDates.map(date => {
                  const cellShifts = getShiftsForCell(employee.id, date);
                  const isCurrentDay = isToday(parseISO(date));

                  return (
                    <div
                      key={`${employee.id}-${date}`}
                      className={cn(
                        "schedule-cell group relative",
                        isCurrentDay && "bg-schedule-today/50"
                      )}
                    >
                      <div className="space-y-1">
                        {cellShifts.map(shift => (
                          <ShiftCard
                            key={shift.id}
                            shift={shift}
                            employee={employee}
                            onEdit={() => handleEditShift(shift)}
                            onDelete={() => onDeleteShift(shift.id)}
                            compact
                          />
                        ))}
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleAddClick(date)}
                        className="absolute bottom-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      </div>

      <AddShiftDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        date={selectedDate}
        employees={employees}
        existingShifts={shifts}
        onAddShift={onAddShift}
        editingShift={editingShift}
        onUpdateShift={onUpdateShift}
      />
    </>
  );
}
