<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id',
        'branch_id',
        'employee_id',
        'shift_id',
        'clock_in_at',
        'clock_out_at',
        'hours_worked',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'clock_in_at' => 'datetime',
            'clock_out_at' => 'datetime',
            'hours_worked' => 'decimal:2',
        ];
    }
}
