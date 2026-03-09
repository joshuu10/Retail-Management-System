<?php

namespace Database\Seeders\Demo;

use App\Enums\BusinessType;
use App\Models\Branch;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\Sale;
use App\Models\Stock;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use App\Models\WorkspaceNotification;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $owner = \App\Models\User::query()->updateOrCreate(
            ['email' => 'owner@retailms.test'],
            ['name' => 'Platform Owner', 'password' => Hash::make('Password123!')]
        );

        $workspaces = [
            ['name' => 'My Shop', 'slug' => 'my-shop', 'business_type' => BusinessType::Shop],
            ['name' => 'My Supermarket', 'slug' => 'my-supermarket', 'business_type' => BusinessType::Supermarket],
            ['name' => 'My Pharmacy', 'slug' => 'my-pharmacy', 'business_type' => BusinessType::Pharmacy],
        ];

        foreach ($workspaces as $item) {
            $workspace = Workspace::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'name' => $item['name'],
                    'business_type' => $item['business_type'],
                    'currency' => 'USD',
                    'timezone' => 'Africa/Dar_es_Salaam',
                    'locale' => 'en',
                    'settings' => ['theme' => 'system'],
                ]
            );

            $membership = WorkspaceMembership::query()->updateOrCreate(
                ['workspace_id' => $workspace->id, 'user_id' => $owner->id],
                ['title' => 'Workspace Owner', 'status' => 'active']
            );

            $membership->roles()->sync([
                Role::query()->where('name', 'workspace_owner')->value('id'),
            ]);

            $branch = Branch::query()->updateOrCreate(
                ['workspace_id' => $workspace->id, 'code' => 'MAIN'],
                ['name' => 'Main Branch', 'is_primary' => true, 'status' => 'active']
            );

            $category = Category::query()->updateOrCreate(
                ['workspace_id' => $workspace->id, 'name' => 'General'],
                ['is_medicine' => $workspace->business_type === BusinessType::Pharmacy]
            );

            $products = [
                ['name' => 'Premium Soap', 'sku' => $workspace->slug.'-SOAP-001', 'is_medicine' => false, 'prescription_required' => false, 'price' => 2.5, 'cost_price' => 1.2],
                ['name' => 'Mineral Water 1L', 'sku' => $workspace->slug.'-WATER-001', 'is_medicine' => false, 'prescription_required' => false, 'price' => 1.3, 'cost_price' => 0.7],
                ['name' => 'Amoxicillin 500mg', 'sku' => $workspace->slug.'-MED-001', 'is_medicine' => true, 'prescription_required' => true, 'price' => 7.9, 'cost_price' => 4.0],
            ];

            foreach ($products as $payload) {
                if ($workspace->business_type !== BusinessType::Pharmacy && $payload['is_medicine']) {
                    continue;
                }

                $product = Product::query()->updateOrCreate(
                    ['workspace_id' => $workspace->id, 'sku' => $payload['sku']],
                    [
                        'category_id' => $category->id,
                        'name' => $payload['name'],
                        'description' => 'Demo product for '.$workspace->name,
                        'price' => $payload['price'],
                        'cost_price' => $payload['cost_price'],
                        'tax_rate' => 18,
                        'reorder_level' => 10,
                        'status' => 'active',
                        'is_medicine' => $payload['is_medicine'],
                        'prescription_required' => $payload['prescription_required'],
                    ]
                );

                Stock::query()->updateOrCreate(
                    ['workspace_id' => $workspace->id, 'branch_id' => $branch->id, 'product_id' => $product->id],
                    ['quantity' => rand(15, 140), 'reserved_quantity' => 0]
                );
            }

            Sale::query()->create([
                'workspace_id' => $workspace->id,
                'branch_id' => $branch->id,
                'sale_number' => 'SEED-'.$workspace->id.'-'.now()->timestamp,
                'status' => 'completed',
                'subtotal' => 100,
                'tax_total' => 18,
                'discount_total' => 0,
                'grand_total' => 118,
                'items_count' => 3,
                'cashier_id' => $owner->id,
                'completed_at' => now()->subHours(rand(1, 12)),
            ]);

            WorkspaceNotification::query()->create([
                'workspace_id' => $workspace->id,
                'branch_id' => $branch->id,
                'type' => 'low_stock',
                'title' => 'Low stock warning',
                'body' => 'At least one product is below reorder level.',
                'severity' => 'warning',
                'is_read' => false,
            ]);
        }

        $owner->update(['active_workspace_id' => Workspace::query()->where('slug', 'my-shop')->value('id')]);
    }
}


