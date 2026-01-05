import { Clock, Trash2, Edit2 } from 'lucide-react';
import { Shift, Employee } from '@/types/schedule';
import { calculateShiftHours } from '@/lib/schedule-utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ShiftCardProps {
  shift: Shift;
  employee: Employee;
  onEdit: () => void;
  onDelete: () => void;
  compact?: boolean;
}

export function ShiftCard({ shift, employee, onEdit, onDelete, compact = false }: ShiftCardProps) {
  const hours = calculateShiftHours(shift);

  return (
    <div
      className="shift-card group relative animate-scale-in"
      style={{ 
        backgroundColor: employee.color,
        color: 'white',
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className={`font-semibold truncate ${compact ? 'text-xs' : 'text-sm'}`}>
            {employee.name}
          </p>
          <div className={`flex items-center gap-1 mt-0.5 opacity-90 ${compact ? 'text-[10px]' : 'text-xs'}`}>
            <Clock className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
            <span>{shift.startTime} - {shift.endTime}</span>
          </div>
          {!compact && (
            <p className="text-xs mt-1 opacity-80">
              {hours.toFixed(1)}h
            </p>
          )}
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 hover:bg-white/30 text-white"
            >
              <Edit2 className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Edit2 className="h-4 w-4 mr-2" />
              Edit Shift
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Shift
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
