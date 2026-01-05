import { useState } from 'react';
import { Employee, WeekSchedule } from '@/types/schedule';
import { formatWeekRange } from '@/lib/schedule-utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Copy, Users, Clock } from 'lucide-react';

interface CopyWeekDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  previousSchedule: WeekSchedule | undefined;
  employees: Employee[];
  onCopy: (options: {
    copyAll?: boolean;
    selectedEmployeeIds?: string[];
    copyTimes?: boolean;
  }) => boolean;
}

export function CopyWeekDialog({
  open,
  onOpenChange,
  previousSchedule,
  employees,
  onCopy,
}: CopyWeekDialogProps) {
  const [copyMode, setCopyMode] = useState<'all' | 'selected'>('all');
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  const [copyTimes, setCopyTimes] = useState(true);

  const employeesWithShifts = employees.filter(emp =>
    previousSchedule?.shifts.some(s => s.employeeId === emp.id)
  );

  const handleCopy = () => {
    const success = onCopy({
      copyAll: copyMode === 'all',
      selectedEmployeeIds: copyMode === 'selected' ? selectedEmployees : undefined,
      copyTimes,
    });

    if (success) {
      onOpenChange(false);
    }
  };

  const toggleEmployee = (empId: string) => {
    setSelectedEmployees(prev =>
      prev.includes(empId)
        ? prev.filter(id => id !== empId)
        : [...prev, empId]
    );
  };

  if (!previousSchedule) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>No Previous Schedule</DialogTitle>
            <DialogDescription>
              There is no schedule from the previous week to copy.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Copy Previous Week Schedule
          </DialogTitle>
          <DialogDescription>
            Copy shifts from {formatWeekRange(previousSchedule.weekStartDate)}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" />
              Which employees?
            </Label>
            <RadioGroup value={copyMode} onValueChange={(v) => setCopyMode(v as 'all' | 'selected')}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="all" id="all" />
                <Label htmlFor="all" className="font-normal cursor-pointer">
                  All employees ({employeesWithShifts.length} with shifts)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="selected" id="selected" />
                <Label htmlFor="selected" className="font-normal cursor-pointer">
                  Selected employees only
                </Label>
              </div>
            </RadioGroup>
          </div>

          {copyMode === 'selected' && (
            <div className="space-y-2 pl-6 animate-fade-in">
              {employeesWithShifts.map(emp => (
                <div key={emp.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={emp.id}
                    checked={selectedEmployees.includes(emp.id)}
                    onCheckedChange={() => toggleEmployee(emp.id)}
                  />
                  <Label htmlFor={emp.id} className="font-normal cursor-pointer flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: emp.color }}
                    />
                    {emp.name}
                  </Label>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" />
              Shift times
            </Label>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="copyTimes"
                checked={copyTimes}
                onCheckedChange={(checked) => setCopyTimes(checked === true)}
              />
              <Label htmlFor="copyTimes" className="font-normal cursor-pointer">
                Copy exact shift times (uncheck to use default 9AM-5PM)
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCopy}
            disabled={copyMode === 'selected' && selectedEmployees.length === 0}
          >
            <Copy className="h-4 w-4 mr-2" />
            Copy Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
