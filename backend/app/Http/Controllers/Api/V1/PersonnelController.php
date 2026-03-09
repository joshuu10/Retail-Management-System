<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreAttendanceRequest;
use App\Http\Requests\Api\V1\StoreEmployeeRequest;
use App\Http\Requests\Api\V1\StoreShiftRequest;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\PerformanceMetric;
use App\Models\Shift;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class PersonnelController extends Controller
{
    use ApiResponse;

    public function employees(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $employees = Employee::query()
            ->forWorkspace($workspaceId)
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($employees);
    }

    public function storeEmployee(StoreEmployeeRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $employee = Employee::query()->create([
            ...$request->validated(),
            'workspace_id' => $workspaceId,
            'status' => $request->input('status', 'active'),
        ]);

        return $this->success($employee, 'Employee created', 201);
    }

    public function updateEmployee(StoreEmployeeRequest $request, Employee $employee)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $employee->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $employee->update($request->validated());

        return $this->success($employee->fresh(), 'Employee updated');
    }

    public function destroyEmployee(Request $request, Employee $employee)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $employee->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $employee->delete();

        return $this->success(message: 'Employee deleted');
    }

    public function shifts(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $rows = Shift::query()
            ->where('workspace_id', $workspaceId)
            ->latest('start_time')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($rows);
    }

    public function storeShift(StoreShiftRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $row = Shift::query()->create([
            ...$request->validated(),
            'workspace_id' => $workspaceId,
            'assigned_by' => $request->user()->id,
            'status' => $request->input('status', 'scheduled'),
        ]);

        return $this->success($row, 'Shift created', 201);
    }

    public function updateShift(StoreShiftRequest $request, Shift $shift)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $shift->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $shift->update($request->validated());

        return $this->success($shift->fresh(), 'Shift updated');
    }

    public function destroyShift(Request $request, Shift $shift)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $shift->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $shift->delete();

        return $this->success(message: 'Shift deleted');
    }

    public function attendances(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $rows = Attendance::query()
            ->where('workspace_id', $workspaceId)
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($rows);
    }

    public function storeAttendance(StoreAttendanceRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $clockInAt = $request->date('clock_in_at');
        $clockOutAt = $request->date('clock_out_at');
        $hours = 0;
        if ($clockInAt && $clockOutAt) {
            $hours = $clockInAt->floatDiffInHours($clockOutAt);
        }

        $row = Attendance::query()->create([
            ...$request->validated(),
            'workspace_id' => $workspaceId,
            'clock_in_at' => $clockInAt ?? now(),
            'clock_out_at' => $clockOutAt,
            'hours_worked' => $hours,
            'status' => $request->input('status', 'present'),
        ]);

        return $this->success($row, 'Attendance recorded', 201);
    }

    public function updateAttendance(StoreAttendanceRequest $request, Attendance $attendance)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $attendance->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $clockInAt = $request->date('clock_in_at');
        $clockOutAt = $request->date('clock_out_at');
        $hours = 0;
        if ($clockInAt && $clockOutAt) {
            $hours = $clockInAt->floatDiffInHours($clockOutAt);
        }

        $attendance->update([
            ...$request->validated(),
            'clock_in_at' => $clockInAt ?? $attendance->clock_in_at,
            'clock_out_at' => $clockOutAt,
            'hours_worked' => $hours,
        ]);

        return $this->success($attendance->fresh(), 'Attendance updated');
    }

    public function destroyAttendance(Request $request, Attendance $attendance)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $attendance->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $attendance->delete();

        return $this->success(message: 'Attendance deleted');
    }

    public function performance(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $rows = PerformanceMetric::query()
            ->where('workspace_id', $workspaceId)
            ->latest('metric_date')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($rows);
    }
}
