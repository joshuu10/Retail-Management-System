<?php

namespace Database\Seeders\Demo;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['name' => 'catalog.read', 'display_name' => 'View catalog', 'module' => 'catalog'],
            ['name' => 'catalog.write', 'display_name' => 'Manage catalog', 'module' => 'catalog'],
            ['name' => 'inventory.read', 'display_name' => 'View inventory', 'module' => 'inventory'],
            ['name' => 'inventory.adjust', 'display_name' => 'Adjust inventory', 'module' => 'inventory'],
            ['name' => 'sales.read', 'display_name' => 'View sales', 'module' => 'sales'],
            ['name' => 'sales.create', 'display_name' => 'Create sales', 'module' => 'sales'],
            ['name' => 'reports.read', 'display_name' => 'View reports', 'module' => 'reports'],
            ['name' => 'audit.read', 'display_name' => 'View audit logs', 'module' => 'compliance'],
            ['name' => 'settings.write', 'display_name' => 'Manage settings', 'module' => 'settings'],
        ];

        foreach ($permissions as $permission) {
            Permission::query()->updateOrCreate(['name' => $permission['name']], $permission);
        }

        $roles = [
            'platform_admin' => ['catalog.read', 'catalog.write', 'inventory.read', 'inventory.adjust', 'sales.read', 'sales.create', 'reports.read', 'audit.read', 'settings.write'],
            'workspace_owner' => ['catalog.read', 'catalog.write', 'inventory.read', 'inventory.adjust', 'sales.read', 'sales.create', 'reports.read', 'audit.read', 'settings.write'],
            'admin' => ['catalog.read', 'catalog.write', 'inventory.read', 'inventory.adjust', 'sales.read', 'sales.create', 'reports.read', 'audit.read'],
            'manager' => ['catalog.read', 'inventory.read', 'inventory.adjust', 'sales.read', 'sales.create', 'reports.read'],
            'cashier' => ['catalog.read', 'inventory.read', 'sales.read', 'sales.create'],
            'storekeeper' => ['catalog.read', 'inventory.read', 'inventory.adjust'],
            'pharmacist' => ['catalog.read', 'catalog.write', 'inventory.read', 'inventory.adjust', 'sales.read', 'sales.create', 'reports.read'],
            'accountant_auditor' => ['sales.read', 'reports.read', 'audit.read'],
        ];

        foreach ($roles as $name => $rolePermissions) {
            $role = Role::query()->updateOrCreate(
                ['name' => $name],
                ['display_name' => str($name)->replace('_', ' ')->title()->value(), 'is_system' => true]
            );

            $role->permissions()->sync(
                Permission::query()->whereIn('name', $rolePermissions)->pluck('id')->all()
            );
        }
    }
}


