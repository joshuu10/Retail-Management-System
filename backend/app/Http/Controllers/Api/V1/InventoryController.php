<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StockAdjustmentRequest;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    use ApiResponse;

    public function stocks(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $rows = Stock::query()
            ->where('workspace_id', $workspaceId)
            ->join('products', 'products.id', '=', 'stocks.product_id')
            ->join('branches', 'branches.id', '=', 'stocks.branch_id')
            ->select([
                'stocks.id',
                'stocks.branch_id',
                'branches.name as branch_name',
                'stocks.product_id',
                'products.name as product_name',
                'products.sku',
                'stocks.quantity',
                'products.reorder_level',
            ])
            ->when($request->filled('branch_id'), fn ($q) => $q->where('stocks.branch_id', $request->integer('branch_id')))
            ->orderBy('products.name')
            ->paginate((int) $request->integer('per_page', 30));

        return $this->success($rows);
    }

    public function adjust(StockAdjustmentRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $stock = DB::transaction(function () use ($request, $workspaceId) {
            $stock = Stock::query()->firstOrCreate([
                'workspace_id' => $workspaceId,
                'branch_id' => $request->integer('branch_id'),
                'product_id' => $request->integer('product_id'),
            ], [
                'quantity' => 0,
                'reserved_quantity' => 0,
            ]);

            $before = (float) $stock->quantity;
            $after = $before + (float) $request->input('quantity_delta');

            if ($after < 0) {
                abort(422, 'Insufficient stock for this adjustment');
            }

            $stock->update(['quantity' => $after]);

            StockMovement::query()->create([
                'workspace_id' => $workspaceId,
                'branch_id' => $request->integer('branch_id'),
                'product_id' => $request->integer('product_id'),
                'type' => 'adjustment',
                'quantity' => $request->input('quantity_delta'),
                'before_quantity' => $before,
                'after_quantity' => $after,
                'reference_type' => 'manual_adjustment',
                'reference_id' => null,
                'reason' => $request->string('reason'),
                'performed_by' => $request->user()->id,
                'meta' => ['branch_id' => $request->integer('branch_id')],
            ]);

            return $stock;
        });

        return $this->success($stock, 'Stock adjusted');
    }

    public function movements(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $movements = StockMovement::query()
            ->where('workspace_id', $workspaceId)
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 30));

        return $this->success($movements);
    }
}


