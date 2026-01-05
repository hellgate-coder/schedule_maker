import { useState, useEffect } from 'react';
import { Employee, Shift } from '@/types/schedule';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatShortDate, hasTimeConflict } from '@/lib/schedule-utils';
import { toast } from 'sonner';

interface AddShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  date: string;
  employees: Employee[];
  existingShifts: Shift[];
  onAddShift: (shift: Omit<Shift, 'id'>) => void;
  editingShift?: Shift;
  onUpdateShift?: (shiftId: string, updates: Partial<Omit<Shift, 'id'>>) => void;
}

export function AddShiftDialog({
  open,
  onOpenChange,
  date,
  employees,
  existingShifts,
  onAddShift,
  editingShift,
  onUpdateShift,
}: AddShiftDialogProps) {
  const [employeeId, setEmployeeId] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [breakMinutes, setBreakMinutes] = useState(0);

  useEffect(() => {
    if (editingShift) {
      setEmployeeId(editingShift.employeeId);
      setStartTime(editingShift.startTime);
      setEndTime(editingShift.endTime);
      setBreakMinutes(editingShift.breakMinutes || 0);
    } else {
      setEmployeeId('');
      setStartTime('09:00');
      setEndTime('17:00');
      setBreakMinutes(0);
    }
  }, [editingShift, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!employeeId) {
      toast.error('Please select an employee');
      return;
    }

    const shiftData = {
      employeeId,
      date,
      startTime,
      endTime,
      breakMinutes: breakMinutes || undefined,
    };

    if (hasTimeConflict(existingShifts, shiftData, editingShift?.id)) {
      toast.error('This shift conflicts with an existing shift for this employee');
      return;
    }

    if (editingShift && onUpdateShift) {
      onUpdateShift(editingShift.id, shiftData);
      toast.success('Shift updated');
    } else {
      onAddShift(shiftData);
      toast.success('Shift added');
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {editingShift ? 'Edit Shift' : 'Add Shift'}{date ? ` - ${formatShortDate(date)}` : ''}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Employee</Label>
            <Select value={employeeId} onValueChange={setEmployeeId} disabled={!!editingShift}>
              <SelectTrigger id="employee" className="touch-target">
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map(emp => (
                  <SelectItem key={emp.id} value={emp.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: emp.color }}
                      />
                      {emp.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="touch-target"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="touch-target"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="break">Break (minutes)</Label>
            <Input
              id="break"
              type="number"
              min={0}
              max={120}
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(parseInt(e.target.value) || 0)}
              className="touch-target"
              placeholder="0"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingShift ? 'Update' : 'Add'} Shift
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
