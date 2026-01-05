import { Employee, Shift } from '@/types/schedule';
import { getWeekDates, formatWeekRange, calculateShiftHours, calculateWeeklyHours } from '@/lib/schedule-utils';
import { format, parseISO } from 'date-fns';

interface PrintableScheduleProps {
  weekStart: string;
  employees: Employee[];
  shifts: Shift[];
}

export function PrintableSchedule({ weekStart, employees, shifts }: PrintableScheduleProps) {
  const weekDates = getWeekDates(weekStart);

  const getShiftsForCell = (employeeId: string, date: string) => {
    return shifts.filter(s => s.employeeId === employeeId && s.date === date);
  };

  return (
    <div className="print-only p-8">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Weekly Schedule</h1>
        <p className="text-gray-600">{formatWeekRange(weekStart)}</p>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2 bg-gray-100 text-left">Employee</th>
            {weekDates.map(date => (
              <th key={date} className="border border-gray-300 p-2 bg-gray-100 text-center">
                <div>{format(parseISO(date), 'EEE')}</div>
                <div className="text-sm font-normal">{format(parseISO(date), 'MMM d')}</div>
              </th>
            ))}
            <th className="border border-gray-300 p-2 bg-gray-100 text-center">Total</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(employee => (
            <tr key={employee.id}>
              <td className="border border-gray-300 p-2">
                <div className="font-medium">{employee.name}</div>
                {employee.role && <div className="text-sm text-gray-600">{employee.role}</div>}
              </td>
              {weekDates.map(date => {
                const cellShifts = getShiftsForCell(employee.id, date);
                return (
                  <td key={date} className="border border-gray-300 p-2 text-center text-sm">
                    {cellShifts.map(shift => (
                      <div key={shift.id}>
                        {shift.startTime} - {shift.endTime}
                      </div>
                    ))}
                  </td>
                );
              })}
              <td className="border border-gray-300 p-2 text-center font-medium">
                {calculateWeeklyHours(shifts, employee.id).toFixed(1)}h
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 text-sm text-gray-500 text-center">
        Generated on {format(new Date(), 'MMMM d, yyyy at h:mm a')}
      </div>
    </div>
  );
}
