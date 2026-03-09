<?php

namespace Tests\Feature\Api\V1;

use App\Models\Branch;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PurchaseFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_purchase_receiving_increases_stock(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $workspace = Workspace::query()->create([
            'name' => 'Purchase WS',
            'slug' => 'purchase-ws',
            'business_type' => 'shop',
            'currency' => 'USD',
            'timezone' => 'UTC',
            'locale' => 'en',
        ]);
        $membership = WorkspaceMembership::query()->create([
            'workspace_id' => $workspace->id,
            'user_id' => $user->id,
            'status' => 'active',
        ]);
        $membership->roles()->sync([Role::query()->where('name', 'workspace_owner')->value('id')]);

        $branch = Branch::query()->create([
            'workspace_id' => $workspace->id,
            'name' => 'Main',
            'code' => 'MAIN',
            'status' => 'active',
            'is_primary' => true,
        ]);
        $product = Product::query()->create([
            'workspace_id' => $workspace->id,
            'name' => 'Purchase Item',
            'sku' => 'PI-001',
            'price' => 10,
            'cost_price' => 5,
        ]);

        $token = $user->createToken('phpunit')->plainTextToken;
        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->postJson('/api/v1/purchases', [
                'branch_id' => $branch->id,
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 12, 'unit_cost' => 4.5, 'tax_rate' => 0],
                ],
            ]);

        $response->assertCreated();
        $this->assertDatabaseHas('stocks', [
            'workspace_id' => $workspace->id,
            'branch_id' => $branch->id,
            'product_id' => $product->id,
            'quantity' => 12,
        ]);
    }
}
