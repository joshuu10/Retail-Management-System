'use client';

import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

export default function PersonnelPage() {
  const { token, activeWorkspace } = useAuthStore();
  const [employeeForm, setEmployeeForm] = useState({
    employee_number: '',
    name: '',
    role_title: '',
    branch_id: '1',
  });
  const [shiftForm, setShiftForm] = useState({
    employee_id: '',
    start_time: '',
    end_time: '',
    branch_id: '1',
  });
  const [attendanceForm, setAttendanceForm] = useState({
    employee_id: '',
    clock_in_at: '',
    clock_out_at: '',
    branch_id: '1',
  });
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [savingShift, setSavingShift] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
  const [editingShiftId, setEditingShiftId] = useState<number | null>(null);
  const [editingAttendanceId, setEditingAttendanceId] = useState<number | null>(null);
  const [editEmployee, setEditEmployee] = useState({ employee_number: '', name: '', role_title: '', branch_id: '1' });
  const [editShift, setEditShift] = useState({ employee_id: '', start_time: '', end_time: '', branch_id: '1' });
  const [editAttendance, setEditAttendance] = useState({ employee_id: '', clock_in_at: '', clock_out_at: '', branch_id: '1' });

  const employees = useQuery({
    queryKey: ['employees', activeWorkspace?.id],
    queryFn: () => apiClient.employees(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  const shifts = useQuery({
    queryKey: ['shifts', activeWorkspace?.id],
    queryFn: () => apiClient.shifts(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });
  const attendance = useQuery({
    queryKey: ['attendance', activeWorkspace?.id],
    queryFn: () => apiClient.attendance(token!, activeWorkspace!.id) as Promise<any>,
    enabled: !!token && !!activeWorkspace,
  });

  if (!activeWorkspace) {
    return <EmptyState title='No workspace selected' body='Choose a workspace to load personnel operations.' />;
  }

  return (
    <div className='grid gap-4 xl:grid-cols-2'>
      <Card>
        <h1 className='text-2xl font-bold'>Employees</h1>
        <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Profiles, role titles, and branch assignments.</p>
        <div className='mb-4 grid gap-2 rounded-xl border border-[hsl(var(--border))] p-3 md:grid-cols-5'>
          <Input placeholder='Emp Number' value={employeeForm.employee_number} onChange={(e) => setEmployeeForm((p) => ({ ...p, employee_number: e.target.value }))} />
          <Input placeholder='Full name' value={employeeForm.name} onChange={(e) => setEmployeeForm((p) => ({ ...p, name: e.target.value }))} />
          <Input placeholder='Role title' value={employeeForm.role_title} onChange={(e) => setEmployeeForm((p) => ({ ...p, role_title: e.target.value }))} />
          <Input placeholder='Branch ID' value={employeeForm.branch_id} onChange={(e) => setEmployeeForm((p) => ({ ...p, branch_id: e.target.value }))} />
          <Button disabled={savingEmployee || !employeeForm.name || !employeeForm.employee_number} onClick={createEmployee}>
            {savingEmployee ? 'Saving...' : 'Create Employee'}
          </Button>
        </div>
        <div className='space-y-2'>
          {(employees.data?.data ?? []).map((item: any) => (
            <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
              {editingEmployeeId === item.id ? (
                <div className='grid gap-2 md:grid-cols-5'>
                  <Input value={editEmployee.employee_number} onChange={(e) => setEditEmployee((p) => ({ ...p, employee_number: e.target.value }))} />
                  <Input value={editEmployee.name} onChange={(e) => setEditEmployee((p) => ({ ...p, name: e.target.value }))} />
                  <Input value={editEmployee.role_title} onChange={(e) => setEditEmployee((p) => ({ ...p, role_title: e.target.value }))} />
                  <Input value={editEmployee.branch_id} onChange={(e) => setEditEmployee((p) => ({ ...p, branch_id: e.target.value }))} />
                  <div className='flex gap-2'>
                    <Button onClick={() => saveEmployee(item.id)}>Save</Button>
                    <Button className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' onClick={() => setEditingEmployeeId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className='flex items-center justify-between gap-2'>
                  <div>
                    <p className='font-semibold'>{item.name}</p>
                    <p className='text-sm text-[hsl(var(--muted-foreground))]'>{item.employee_number} • {item.role_title ?? '-'}</p>
                  </div>
                  <div className='flex gap-2'>
                    <Button
                      className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
                      onClick={() => {
                        setEditingEmployeeId(item.id);
                        setEditEmployee({
                          employee_number: item.employee_number ?? '',
                          name: item.name ?? '',
                          role_title: item.role_title ?? '',
                          branch_id: String(item.branch_id ?? 1),
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button className='bg-red-500 text-white' onClick={() => deleteEmployee(item.id)}>Delete</Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className='text-2xl font-bold'>Shifts</h2>
        <p className='mb-4 text-sm text-[hsl(var(--muted-foreground))]'>Scheduling and attendance baseline for branch teams.</p>
        <div className='mb-4 grid gap-2 rounded-xl border border-[hsl(var(--border))] p-3 md:grid-cols-5'>
          <Input placeholder='Employee ID' value={shiftForm.employee_id} onChange={(e) => setShiftForm((p) => ({ ...p, employee_id: e.target.value }))} />
          <Input placeholder='Start (YYYY-MM-DD HH:mm:ss)' value={shiftForm.start_time} onChange={(e) => setShiftForm((p) => ({ ...p, start_time: e.target.value }))} />
          <Input placeholder='End (optional)' value={shiftForm.end_time} onChange={(e) => setShiftForm((p) => ({ ...p, end_time: e.target.value }))} />
          <Input placeholder='Branch ID' value={shiftForm.branch_id} onChange={(e) => setShiftForm((p) => ({ ...p, branch_id: e.target.value }))} />
          <Button disabled={savingShift || !shiftForm.employee_id || !shiftForm.start_time} onClick={createShift}>
            {savingShift ? 'Saving...' : 'Create Shift'}
          </Button>
        </div>
        <div className='space-y-2'>
          {(shifts.data?.data ?? []).map((item: any) => (
            <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
              {editingShiftId === item.id ? (
                <div className='grid gap-2 md:grid-cols-5'>
                  <Input value={editShift.employee_id} onChange={(e) => setEditShift((p) => ({ ...p, employee_id: e.target.value }))} />
                  <Input value={editShift.start_time} onChange={(e) => setEditShift((p) => ({ ...p, start_time: e.target.value }))} />
                  <Input value={editShift.end_time} onChange={(e) => setEditShift((p) => ({ ...p, end_time: e.target.value }))} />
                  <Input value={editShift.branch_id} onChange={(e) => setEditShift((p) => ({ ...p, branch_id: e.target.value }))} />
                  <div className='flex gap-2'>
                    <Button onClick={() => saveShift(item.id)}>Save</Button>
                    <Button className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' onClick={() => setEditingShiftId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className='flex items-center justify-between gap-2'>
                  <div>
                    <p className='font-semibold'>{item.status}</p>
                    <p className='text-sm text-[hsl(var(--muted-foreground))]'>{item.start_time}</p>
                  </div>
                  <div className='flex gap-2'>
                    <Button
                      className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
                      onClick={() => {
                        setEditingShiftId(item.id);
                        setEditShift({
                          employee_id: String(item.employee_id ?? ''),
                          start_time: item.start_time ?? '',
                          end_time: item.end_time ?? '',
                          branch_id: String(item.branch_id ?? 1),
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button className='bg-red-500 text-white' onClick={() => deleteShift(item.id)}>Delete</Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
        <h3 className='mt-6 text-xl font-bold'>Attendance</h3>
        <div className='mb-4 mt-2 grid gap-2 rounded-xl border border-[hsl(var(--border))] p-3 md:grid-cols-5'>
          <Input placeholder='Employee ID' value={attendanceForm.employee_id} onChange={(e) => setAttendanceForm((p) => ({ ...p, employee_id: e.target.value }))} />
          <Input placeholder='Clock In (YYYY-MM-DD HH:mm:ss)' value={attendanceForm.clock_in_at} onChange={(e) => setAttendanceForm((p) => ({ ...p, clock_in_at: e.target.value }))} />
          <Input placeholder='Clock Out (optional)' value={attendanceForm.clock_out_at} onChange={(e) => setAttendanceForm((p) => ({ ...p, clock_out_at: e.target.value }))} />
          <Input placeholder='Branch ID' value={attendanceForm.branch_id} onChange={(e) => setAttendanceForm((p) => ({ ...p, branch_id: e.target.value }))} />
          <Button disabled={savingAttendance || !attendanceForm.employee_id || !attendanceForm.clock_in_at} onClick={createAttendance}>
            {savingAttendance ? 'Saving...' : 'Record Attendance'}
          </Button>
        </div>
        <div className='space-y-2'>
          {(attendance.data?.data ?? []).slice(0, 6).map((item: any) => (
            <div key={item.id} className='rounded-xl border border-[hsl(var(--border))] p-3'>
              {editingAttendanceId === item.id ? (
                <div className='grid gap-2 md:grid-cols-5'>
                  <Input value={editAttendance.employee_id} onChange={(e) => setEditAttendance((p) => ({ ...p, employee_id: e.target.value }))} />
                  <Input value={editAttendance.clock_in_at} onChange={(e) => setEditAttendance((p) => ({ ...p, clock_in_at: e.target.value }))} />
                  <Input value={editAttendance.clock_out_at} onChange={(e) => setEditAttendance((p) => ({ ...p, clock_out_at: e.target.value }))} />
                  <Input value={editAttendance.branch_id} onChange={(e) => setEditAttendance((p) => ({ ...p, branch_id: e.target.value }))} />
                  <div className='flex gap-2'>
                    <Button onClick={() => saveAttendance(item.id)}>Save</Button>
                    <Button className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]' onClick={() => setEditingAttendanceId(null)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <div className='flex items-center justify-between gap-2'>
                  <div>
                    <p className='font-semibold'>{item.status}</p>
                    <p className='text-sm text-[hsl(var(--muted-foreground))]'>
                      Emp #{item.employee_id} • {item.clock_in_at}
                    </p>
                  </div>
                  <div className='flex gap-2'>
                    <Button
                      className='bg-[hsl(var(--muted))] text-[hsl(var(--foreground))]'
                      onClick={() => {
                        setEditingAttendanceId(item.id);
                        setEditAttendance({
                          employee_id: String(item.employee_id ?? ''),
                          clock_in_at: item.clock_in_at ?? '',
                          clock_out_at: item.clock_out_at ?? '',
                          branch_id: String(item.branch_id ?? 1),
                        });
                      }}
                    >
                      Edit
                    </Button>
                    <Button className='bg-red-500 text-white' onClick={() => deleteAttendance(item.id)}>Delete</Button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );

  async function createEmployee() {
    if (!token || !activeWorkspace) return;
    setSavingEmployee(true);
    try {
      await apiClient.createEmployee(token, activeWorkspace.id, {
        employee_number: employeeForm.employee_number,
        name: employeeForm.name,
        role_title: employeeForm.role_title || null,
        branch_id: Number(employeeForm.branch_id),
      });
      setEmployeeForm({ employee_number: '', name: '', role_title: '', branch_id: employeeForm.branch_id });
      await employees.refetch();
    } finally {
      setSavingEmployee(false);
    }
  }

  async function createShift() {
    if (!token || !activeWorkspace) return;
    setSavingShift(true);
    try {
      await apiClient.createShift(token, activeWorkspace.id, {
        employee_id: Number(shiftForm.employee_id),
        branch_id: Number(shiftForm.branch_id),
        start_time: shiftForm.start_time,
        end_time: shiftForm.end_time || null,
      });
      setShiftForm({ employee_id: '', start_time: '', end_time: '', branch_id: shiftForm.branch_id });
      await shifts.refetch();
    } finally {
      setSavingShift(false);
    }
  }

  async function createAttendance() {
    if (!token || !activeWorkspace) return;
    setSavingAttendance(true);
    try {
      await apiClient.createAttendance(token, activeWorkspace.id, {
        employee_id: Number(attendanceForm.employee_id),
        branch_id: Number(attendanceForm.branch_id),
        clock_in_at: attendanceForm.clock_in_at,
        clock_out_at: attendanceForm.clock_out_at || null,
      });
      setAttendanceForm({ employee_id: '', clock_in_at: '', clock_out_at: '', branch_id: attendanceForm.branch_id });
      await attendance.refetch();
    } finally {
      setSavingAttendance(false);
    }
  }

  async function saveEmployee(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.updateEmployee(token, activeWorkspace.id, id, {
      employee_number: editEmployee.employee_number,
      name: editEmployee.name,
      role_title: editEmployee.role_title || null,
      branch_id: Number(editEmployee.branch_id),
    });
    setEditingEmployeeId(null);
    await employees.refetch();
  }

  async function deleteEmployee(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.deleteEmployee(token, activeWorkspace.id, id);
    await employees.refetch();
  }

  async function saveShift(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.updateShift(token, activeWorkspace.id, id, {
      employee_id: Number(editShift.employee_id),
      start_time: editShift.start_time,
      end_time: editShift.end_time || null,
      branch_id: Number(editShift.branch_id),
    });
    setEditingShiftId(null);
    await shifts.refetch();
  }

  async function deleteShift(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.deleteShift(token, activeWorkspace.id, id);
    await shifts.refetch();
  }

  async function saveAttendance(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.updateAttendance(token, activeWorkspace.id, id, {
      employee_id: Number(editAttendance.employee_id),
      clock_in_at: editAttendance.clock_in_at,
      clock_out_at: editAttendance.clock_out_at || null,
      branch_id: Number(editAttendance.branch_id),
    });
    setEditingAttendanceId(null);
    await attendance.refetch();
  }

  async function deleteAttendance(id: number) {
    if (!token || !activeWorkspace) return;
    await apiClient.deleteAttendance(token, activeWorkspace.id, id);
    await attendance.refetch();
  }
}
