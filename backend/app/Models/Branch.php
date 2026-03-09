<?php

namespace App\Models;

use App\Models\Concerns\BelongsToWorkspace;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use HasFactory;
    use BelongsToWorkspace;

    protected $fillable = ['workspace_id', 'name', 'code', 'address', 'phone', 'is_primary', 'status'];

    protected function casts(): array
    {
        return ['is_primary' => 'boolean'];
    }
}


