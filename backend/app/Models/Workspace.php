<?php

namespace App\Models;

use App\Enums\BusinessType;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Workspace extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'slug',
        'business_type',
        'currency',
        'timezone',
        'locale',
        'logo_path',
        'settings',
    ];

    protected function casts(): array
    {
        return [
            'business_type' => BusinessType::class,
            'settings' => 'array',
        ];
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(WorkspaceMembership::class);
    }

    public function branches(): HasMany
    {
        return $this->hasMany(Branch::class);
    }
}


