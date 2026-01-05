import { useState } from 'react';
import { useScheduleStore } from '@/hooks/useScheduleStore';
import { WeekNavigator } from '@/components/schedule/WeekNavigator';
import { ScheduleGrid } from '@/components/schedule/ScheduleGrid';
import { EmployeeList } from '@/components/employees/EmployeeList';
import { CopyWeekDialog } from '@/components/schedule/CopyWeekDialog';
import { PrintableSchedule } from '@/components/schedule/PrintableSchedule';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Copy,
  Printer,
  Users,
  Table,
  LayoutGrid,
  Calendar,
  Menu,
} from 'lucide-react';
import { toast } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';

export default function Index() {
  const isMobile = useIsMobile();
  const [viewMode, setViewMode] = useState<'table' | 'cards'>(isMobile ? 'cards' : 'table');
  const [copyDialogOpen, setCopyDialogOpen] = useState(false);
  const [employeeSheetOpen, setEmployeeSheetOpen] = useState(false);

  const {
    employees,
    currentWeekStart,
    shifts,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    addShift,
    updateShift,
    deleteShift,
    goToPreviousWeek,
    goToNextWeek,
    goToCurrentWeek,
    copyPreviousWeek,
    getPreviousWeekSchedule,
  } = useScheduleStore();

  const handleCopyWeek = (options: Parameters<typeof copyPreviousWeek>[0]) => {
    const success = copyPreviousWeek(options);
    if (success) {
      toast.success('Previous week schedule copied');
    }
    return success;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b no-print">
        <div className="container py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl font-bold text-foreground">Schedule Maker</h1>
                <p className="text-sm text-muted-foreground">Manage your team's schedule</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Desktop employee button */}
              <Sheet open={employeeSheetOpen} onOpenChange={setEmployeeSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="hidden sm:flex gap-2 touch-target">
                    <Users className="h-4 w-4" />
                    Employees
                    <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs font-medium">
                      {employees.length}
                    </span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[400px] sm:w-[540px]">
                  <EmployeeList
                    employees={employees}
                    onAdd={addEmployee}
                    onUpdate={updateEmployee}
                    onDelete={deleteEmployee}
                  />
                </SheetContent>
              </Sheet>

              {/* Mobile menu */}
              <Sheet open={employeeSheetOpen} onOpenChange={setEmployeeSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="sm:hidden touch-target">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-[90vw]">
                  <EmployeeList
                    employees={employees}
                    onAdd={addEmployee}
                    onUpdate={updateEmployee}
                    onDelete={deleteEmployee}
                  />
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container py-6 no-print">
        {/* Week navigation and actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <WeekNavigator
            currentWeekStart={currentWeekStart}
            onPreviousWeek={goToPreviousWeek}
            onNextWeek={goToNextWeek}
            onCurrentWeek={goToCurrentWeek}
          />

          <div className="flex items-center gap-2 flex-wrap">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'table' | 'cards')}>
              <TabsList>
                <TabsTrigger value="table" className="gap-1.5">
                  <Table className="h-4 w-4" />
                  <span className="hidden sm:inline">Table</span>
                </TabsTrigger>
                <TabsTrigger value="cards" className="gap-1.5">
                  <LayoutGrid className="h-4 w-4" />
                  <span className="hidden sm:inline">Cards</span>
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <Button
              variant="outline"
              onClick={() => setCopyDialogOpen(true)}
              className="gap-2 touch-target"
            >
              <Copy className="h-4 w-4" />
              <span className="hidden sm:inline">Copy Last Week</span>
            </Button>

            <Button
              variant="outline"
              onClick={handlePrint}
              className="gap-2 touch-target"
            >
              <Printer className="h-4 w-4" />
              <span className="hidden sm:inline">Print</span>
            </Button>
          </div>
        </div>

        {/* Schedule grid */}
        {employees.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <Users className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">No employees yet</h2>
            <p className="text-muted-foreground mb-6 max-w-md">
              Add employees to start creating your weekly schedule
            </p>
            <Button onClick={() => setEmployeeSheetOpen(true)} className="gap-2">
              <Users className="h-4 w-4" />
              Add Employees
            </Button>
          </div>
        ) : (
          <ScheduleGrid
            weekStart={currentWeekStart}
            employees={employees}
            shifts={shifts}
            onAddShift={addShift}
            onUpdateShift={updateShift}
            onDeleteShift={deleteShift}
            viewMode={viewMode}
          />
        )}
      </main>

      {/* Copy week dialog */}
      <CopyWeekDialog
        open={copyDialogOpen}
        onOpenChange={setCopyDialogOpen}
        previousSchedule={getPreviousWeekSchedule()}
        employees={employees}
        onCopy={handleCopyWeek}
      />

      {/* Printable version */}
      <PrintableSchedule
        weekStart={currentWeekStart}
        employees={employees}
        shifts={shifts}
      />
    </div>
  );
}
