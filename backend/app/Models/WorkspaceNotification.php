<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WorkspaceNotification extends Model
{
    use HasFactory;

    protected $table = 'workspace_notifications';

    protected $fillable = [
        'workspace_id', 'branch_id', 'user_id', 'type', 'title', 'body', 'severity', 'is_read', 'meta', 'read_at',
    ];

    protected function casts(): array
    {
        return ['is_read' => 'boolean', 'meta' => 'array', 'read_at' => 'datetime'];
    }
}


