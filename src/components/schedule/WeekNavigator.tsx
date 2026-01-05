import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatWeekRange, getWeekStart } from '@/lib/schedule-utils';
import { format, parseISO, isThisWeek } from 'date-fns';

interface WeekNavigatorProps {
  currentWeekStart: string;
  onPreviousWeek: () => void;
  onNextWeek: () => void;
  onCurrentWeek: () => void;
}

export function WeekNavigator({
  currentWeekStart,
  onPreviousWeek,
  onNextWeek,
  onCurrentWeek,
}: WeekNavigatorProps) {
  const isCurrentWeek = isThisWeek(parseISO(currentWeekStart), { weekStartsOn: 1 });

  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          onClick={onPreviousWeek}
          className="h-10 w-10 touch-target"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={onNextWeek}
          className="h-10 w-10 touch-target"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>
      
      <div className="flex-1 min-w-0">
        <h2 className="text-lg sm:text-xl font-semibold text-foreground truncate">
          {formatWeekRange(currentWeekStart)}
        </h2>
      </div>
      
      {!isCurrentWeek && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onCurrentWeek}
          className="gap-2 touch-target whitespace-nowrap"
        >
          <Calendar className="h-4 w-4" />
          <span className="hidden sm:inline">Today</span>
        </Button>
      )}
    </div>
  );
}
