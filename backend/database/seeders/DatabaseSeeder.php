<?php

namespace Database\Seeders;

use Database\Seeders\Demo\DemoDataSeeder;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            DemoDataSeeder::class,
        ]);
    }
}


