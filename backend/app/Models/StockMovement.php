<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StockMovement extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id', 'branch_id', 'product_id', 'type', 'quantity', 'before_quantity',
        'after_quantity', 'reference_type', 'reference_id', 'reason', 'performed_by', 'meta',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:3',
            'before_quantity' => 'decimal:3',
            'after_quantity' => 'decimal:3',
            'meta' => 'array',
        ];
    }
}


