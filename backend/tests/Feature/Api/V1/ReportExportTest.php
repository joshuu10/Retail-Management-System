<?php

namespace Tests\Feature\Api\V1;

use App\Models\Role;
use App\Models\Sale;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use Database\Seeders\Demo\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReportExportTest extends TestCase
{
    use RefreshDatabase;

    public function test_report_exports_are_available(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->create();
        $workspace = Workspace::query()->create([
            'name' => 'Report WS',
            'slug' => 'report-ws',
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

        Sale::query()->create([
            'workspace_id' => $workspace->id,
            'sale_number' => 'RT-1',
            'status' => 'completed',
            'subtotal' => 100,
            'tax_total' => 0,
            'discount_total' => 0,
            'grand_total' => 100,
            'items_count' => 1,
            'completed_at' => now(),
        ]);

        $token = $user->createToken('phpunit')->plainTextToken;

        $csv = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->get('/api/v1/reports/sales-trend/export/csv');
        $csv->assertOk();
        $this->assertStringContainsString('text/csv', $csv->headers->get('content-type'));

        $pdf = $this->withHeader('Authorization', 'Bearer '.$token)
            ->withHeader('X-Workspace-Id', $workspace->id)
            ->get('/api/v1/reports/sales-trend/export/pdf');
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', $pdf->headers->get('content-type'));
    }
}
