<?php

namespace Tests\Feature\Api\V1;

use App\Models\Branch;
use App\Models\Product;
use App\Models\Role;
use App\Models\Stock;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SalesFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_sale_reduces_stock_and_creates_sale_record(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $workspace = Workspace::query()->create([
            'name' => 'POS WS',
            'slug' => 'pos-ws',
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
            'name' => 'POS Item',
            'sku' => 'POS-001',
            'price' => 10,
            'cost_price' => 5,
            'tax_rate' => 0,
            'status' => 'active',
        ]);

        Stock::query()->create([
            'workspace_id' => $workspace->id,
            'branch_id' => $branch->id,
            'product_id' => $product->id,
            'quantity' => 20,
            'reserved_quantity' => 0,
        ]);

        $token = $user->createToken('phpunit')->plainTextToken;

        $response = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->postJson('/api/v1/sales', [
                'branch_id' => $branch->id,
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 3, 'unit_price' => 10, 'tax_rate' => 0],
                ],
                'payments' => [
                    ['method' => 'cash', 'amount' => 30],
                ],
            ]);

        $response->assertCreated();
        $this->assertDatabaseHas('sales', ['workspace_id' => $workspace->id]);
        $this->assertDatabaseHas('stocks', ['product_id' => $product->id, 'quantity' => 17]);
    }
}


