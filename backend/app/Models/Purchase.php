<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Purchase extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id', 'branch_id', 'supplier_id', 'reference', 'status', 'subtotal', 'tax_total',
        'discount_total', 'grand_total', 'payment_status', 'purchased_at', 'received_at', 'created_by',
    ];

    protected function casts(): array
    {
        return [
            'subtotal' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'purchased_at' => 'datetime',
            'received_at' => 'datetime',
        ];
    }
}


