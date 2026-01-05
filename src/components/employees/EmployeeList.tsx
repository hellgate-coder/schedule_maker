import { useState } from 'react';
import { Employee } from '@/types/schedule';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Plus, MoreVertical, Edit2, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';

interface EmployeeListProps {
  employees: Employee[];
  onAdd: (employee: Omit<Employee, 'id' | 'color'>) => void;
  onUpdate: (id: string, updates: Partial<Omit<Employee, 'id'>>) => void;
  onDelete: (id: string) => void;
}

export function EmployeeList({ employees, onAdd, onUpdate, onDelete }: EmployeeListProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');

  const openAddDialog = () => {
    setEditingEmployee(null);
    setName('');
    setRole('');
    setDepartment('');
    setDialogOpen(true);
  };

  const openEditDialog = (employee: Employee) => {
    setEditingEmployee(employee);
    setName(employee.name);
    setRole(employee.role || '');
    setDepartment(employee.department || '');
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter a name');
      return;
    }

    if (editingEmployee) {
      onUpdate(editingEmployee.id, {
        name: name.trim(),
        role: role.trim() || undefined,
        department: department.trim() || undefined,
      });
      toast.success('Employee updated');
    } else {
      onAdd({
        name: name.trim(),
        role: role.trim() || undefined,
        department: department.trim() || undefined,
      });
      toast.success('Employee added');
    }

    setDialogOpen(false);
  };

  const handleDelete = (employee: Employee) => {
    onDelete(employee.id);
    toast.success(`${employee.name} removed`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Employees</h2>
        <Button onClick={openAddDialog} size="sm" className="touch-target">
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      {employees.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <User className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>No employees yet</p>
          <p className="text-sm">Add employees to start creating schedules</p>
        </div>
      ) : (
        <div className="space-y-2">
          {employees.map(employee => (
            <div
              key={employee.id}
              className="flex items-center gap-3 p-3 bg-card rounded-lg border animate-fade-in"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
                style={{ backgroundColor: employee.color }}
              >
                {employee.name.charAt(0).toUpperCase()}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">{employee.name}</p>
                {(employee.role || employee.department) && (
                  <p className="text-sm text-muted-foreground truncate">
                    {[employee.role, employee.department].filter(Boolean).join(' • ')}
                  </p>
                )}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => openEditDialog(employee)}>
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleDelete(employee)}
                    className="text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Remove
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {editingEmployee ? 'Edit Employee' : 'Add Employee'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className="touch-target"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Server, Manager"
                className="touch-target"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., Kitchen, Front of House"
                className="touch-target"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingEmployee ? 'Update' : 'Add'} Employee
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
