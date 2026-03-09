<?php

namespace Tests\Feature\Api\V1;

use App\Models\Branch;
use App\Models\Employee;
use App\Models\Product;
use App\Models\Purchase;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CrudMutationTest extends TestCase
{
    use RefreshDatabase;

    public function test_supplier_purchase_and_employee_can_be_updated_and_deleted(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $workspace = Workspace::query()->create([
            'name' => 'CRUD WS',
            'slug' => 'crud-ws',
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
            'name' => 'Item',
            'sku' => 'ITEM-1',
            'price' => 10,
            'cost_price' => 5,
        ]);
        $supplier = Supplier::query()->create([
            'workspace_id' => $workspace->id,
            'name' => 'Alpha Supplier',
        ]);
        $purchase = Purchase::query()->create([
            'workspace_id' => $workspace->id,
            'branch_id' => $branch->id,
            'reference' => 'PO-1',
            'status' => 'received',
            'subtotal' => 10,
            'tax_total' => 0,
            'discount_total' => 0,
            'grand_total' => 10,
            'payment_status' => 'unpaid',
        ]);
        $employee = Employee::query()->create([
            'workspace_id' => $workspace->id,
            'branch_id' => $branch->id,
            'employee_number' => 'E001',
            'name' => 'Emp A',
            'status' => 'active',
        ]);
        $this->assertNotNull($product);

        $token = $user->createToken('phpunit')->plainTextToken;

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->putJson('/api/v1/suppliers/'.$supplier->id, ['name' => 'Beta Supplier'])
            ->assertOk();
        $this->assertDatabaseHas('suppliers', ['id' => $supplier->id, 'name' => 'Beta Supplier']);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->putJson('/api/v1/purchases/'.$purchase->id, ['status' => 'cancelled', 'payment_status' => 'paid'])
            ->assertOk();
        $this->assertDatabaseHas('purchases', ['id' => $purchase->id, 'status' => 'cancelled', 'payment_status' => 'paid']);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->putJson('/api/v1/personnel/employees/'.$employee->id, [
                'employee_number' => 'E001',
                'name' => 'Emp B',
                'branch_id' => $branch->id,
            ])->assertOk();
        $this->assertDatabaseHas('employees', ['id' => $employee->id, 'name' => 'Emp B']);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->delete('/api/v1/suppliers/'.$supplier->id)
            ->assertOk();
        $this->assertSoftDeleted('suppliers', ['id' => $supplier->id]);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->delete('/api/v1/purchases/'.$purchase->id)
            ->assertOk();
        $this->assertDatabaseMissing('purchases', ['id' => $purchase->id]);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->delete('/api/v1/personnel/employees/'.$employee->id)
            ->assertOk();
        $this->assertSoftDeleted('employees', ['id' => $employee->id]);
    }
}
