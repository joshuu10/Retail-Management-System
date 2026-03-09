<?php

namespace Tests\Feature\Api\V1;

use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkspaceIsolationTest extends TestCase
{
    use RefreshDatabase;

    public function test_products_are_scoped_by_workspace(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();

        $workspaceA = Workspace::query()->create([
            'name' => 'A',
            'slug' => 'a',
            'business_type' => 'shop',
            'currency' => 'USD',
            'timezone' => 'UTC',
            'locale' => 'en',
        ]);

        $workspaceB = Workspace::query()->create([
            'name' => 'B',
            'slug' => 'b',
            'business_type' => 'pharmacy',
            'currency' => 'USD',
            'timezone' => 'UTC',
            'locale' => 'en',
        ]);

        foreach ([$workspaceA, $workspaceB] as $workspace) {
            $membership = WorkspaceMembership::query()->create([
                'workspace_id' => $workspace->id,
                'user_id' => $user->id,
                'status' => 'active',
            ]);

            $membership->roles()->sync([Role::query()->where('name', 'workspace_owner')->value('id')]);
        }

        Product::query()->create([
            'workspace_id' => $workspaceA->id,
            'name' => 'A Product',
            'sku' => 'A-001',
            'price' => 10,
            'cost_price' => 5,
        ]);

        Product::query()->create([
            'workspace_id' => $workspaceB->id,
            'name' => 'B Product',
            'sku' => 'B-001',
            'price' => 10,
            'cost_price' => 5,
        ]);

        $token = $user->createToken('phpunit')->plainTextToken;

        $responseA = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspaceA->id)
            ->getJson('/api/v1/products');

        $responseA->assertOk();
        $this->assertCount(1, $responseA->json('data'));
        $this->assertSame('A Product', $responseA->json('data.0.name'));

        $responseB = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspaceB->id)
            ->getJson('/api/v1/products');

        $responseB->assertOk();
        $this->assertSame('B Product', $responseB->json('data.0.name'));
    }
}


