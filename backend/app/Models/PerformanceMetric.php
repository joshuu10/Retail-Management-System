<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PerformanceMetric extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id',
        'branch_id',
        'employee_id',
        'metric_date',
        'sales_count',
        'sales_total',
        'returns_count',
        'accuracy_score',
    ];

    protected function casts(): array
    {
        return [
            'metric_date' => 'date',
            'sales_total' => 'decimal:2',
            'accuracy_score' => 'decimal:2',
        ];
    }
}
