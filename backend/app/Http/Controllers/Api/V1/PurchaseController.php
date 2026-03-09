<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePurchaseRequest;
use App\Models\Purchase;
use App\Models\PurchaseItem;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $purchases = Purchase::query()
            ->where('workspace_id', $workspaceId)
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($purchases);
    }

    public function store(StorePurchaseRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $purchase = DB::transaction(function () use ($request, $workspaceId) {
            $subtotal = 0.0;
            $taxTotal = 0.0;
            $items = $request->validated('items');

            foreach ($items as $item) {
                $lineSubtotal = (float) $item['quantity'] * (float) $item['unit_cost'];
                $lineTax = $lineSubtotal * ((float) ($item['tax_rate'] ?? 0) / 100);
                $subtotal += $lineSubtotal;
                $taxTotal += $lineTax;
            }

            $purchase = Purchase::query()->create([
                'workspace_id' => $workspaceId,
                'branch_id' => $request->integer('branch_id'),
                'supplier_id' => $request->integer('supplier_id') ?: null,
                'reference' => 'PO-'.now()->format('Ymd').'-'.str_pad((string) random_int(1, 9999), 4, '0', STR_PAD_LEFT),
                'status' => 'received',
                'subtotal' => $subtotal,
                'tax_total' => $taxTotal,
                'discount_total' => 0,
                'grand_total' => $subtotal + $taxTotal,
                'payment_status' => $request->input('payment_status', 'unpaid'),
                'purchased_at' => now(),
                'received_at' => now(),
                'created_by' => $request->user()->id,
            ]);

            foreach ($items as $item) {
                $lineSubtotal = (float) $item['quantity'] * (float) $item['unit_cost'];
                $lineTax = $lineSubtotal * ((float) ($item['tax_rate'] ?? 0) / 100);

                PurchaseItem::query()->create([
                    'workspace_id' => $workspaceId,
                    'purchase_id' => $purchase->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_cost' => $item['unit_cost'],
                    'tax_rate' => $item['tax_rate'] ?? 0,
                    'line_total' => $lineSubtotal + $lineTax,
                ]);

                $stock = Stock::query()->firstOrCreate([
                    'workspace_id' => $workspaceId,
                    'branch_id' => $request->integer('branch_id'),
                    'product_id' => $item['product_id'],
                ], [
                    'quantity' => 0,
                    'reserved_quantity' => 0,
                ]);

                $before = (float) $stock->quantity;
                $after = $before + (float) $item['quantity'];
                $stock->update(['quantity' => $after]);

                StockMovement::query()->create([
                    'workspace_id' => $workspaceId,
                    'branch_id' => $request->integer('branch_id'),
                    'product_id' => $item['product_id'],
                    'type' => 'purchase_receive',
                    'quantity' => $item['quantity'],
                    'before_quantity' => $before,
                    'after_quantity' => $after,
                    'reference_type' => Purchase::class,
                    'reference_id' => $purchase->id,
                    'reason' => 'Purchase receiving',
                    'performed_by' => $request->user()->id,
                    'meta' => ['supplier_id' => $request->integer('supplier_id')],
                ]);
            }

            return $purchase;
        });

        return $this->success($purchase, 'Purchase received', 201);
    }

    public function update(Request $request, Purchase $purchase)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $purchase->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $validated = $request->validate([
            'status' => ['nullable', 'in:draft,received,cancelled'],
            'payment_status' => ['nullable', 'in:unpaid,partial,paid'],
        ]);

        $purchase->update($validated);

        return $this->success($purchase->fresh(), 'Purchase updated');
    }

    public function destroy(Request $request, Purchase $purchase)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $purchase->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $purchase->delete();

        return $this->success(message: 'Purchase deleted');
    }
}
