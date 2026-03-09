<?php

namespace App\Models;

use App\Models\Concerns\BelongsToWorkspace;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Category extends Model
{
    use HasFactory;
    use SoftDeletes;
    use BelongsToWorkspace;

    protected $fillable = ['workspace_id', 'name', 'description', 'is_medicine'];

    protected function casts(): array
    {
        return ['is_medicine' => 'boolean'];
    }
}


