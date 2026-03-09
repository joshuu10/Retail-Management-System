<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sale extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id', 'branch_id', 'sale_number', 'status', 'subtotal', 'tax_total', 'discount_total',
        'grand_total', 'items_count', 'customer_name', 'cashier_id', 'suspended_at', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'suspended_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }
}


