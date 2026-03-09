<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'workspace_id', 'branch_id', 'actor_id', 'action', 'entity_type', 'entity_id', 'ip_address',
        'user_agent', 'changes',
    ];

    protected function casts(): array
    {
        return ['changes' => 'array'];
    }
}


