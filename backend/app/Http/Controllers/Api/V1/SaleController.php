<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreSaleRequest;
use App\Http\Resources\Api\V1\SaleResource;
use App\Models\Payment;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Stock;
use App\Models\StockMovement;
use App\Services\Auth\AuditLogger;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SaleController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly AuditLogger $auditLogger)
    {
    }

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $sales = Sale::query()
            ->where('workspace_id', $workspaceId)
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return SaleResource::collection($sales);
    }

    public function store(StoreSaleRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $sale = DB::transaction(function () use ($request, $workspaceId) {
            $subtotal = 0;
            $taxTotal = 0;

            foreach ($request->validated('items') as $item) {
                $lineSubtotal = (float) $item['quantity'] * (float) $item['unit_price'];
                $lineTax = $lineSubtotal * ((float) ($item['tax_rate'] ?? 0) / 100);
                $subtotal += $lineSubtotal;
                $taxTotal += $lineTax;

                $stock = Stock::query()->firstOrCreate([
                    'workspace_id' => $workspaceId,
                    'branch_id' => $request->integer('branch_id'),
                    'product_id' => $item['product_id'],
                ], [
                    'quantity' => 0,
                    'reserved_quantity' => 0,
                ]);

                if ((float) $stock->quantity < (float) $item['quantity']) {
                    abort(422, 'Insufficient stock for product '.$item['product_id']);
                }

                $before = (float) $stock->quantity;
                $after = $before - (float) $item['quantity'];
                $stock->update(['quantity' => $after]);

                StockMovement::query()->create([
                    'workspace_id' => $workspaceId,
                    'branch_id' => $request->integer('branch_id'),
                    'product_id' => $item['product_id'],
                    'type' => 'sale',
                    'quantity' => -1 * (float) $item['quantity'],
                    'before_quantity' => $before,
                    'after_quantity' => $after,
                    'reference_type' => Sale::class,
                    'reference_id' => null,
                    'reason' => 'Sale checkout',
                    'performed_by' => $request->user()->id,
                    'meta' => ['source' => 'pos'],
                ]);
            }

            $discountTotal = (float) $request->input('discount_total', 0);
            $grandTotal = max(0, $subtotal + $taxTotal - $discountTotal);

            $sale = Sale::query()->create([
                'workspace_id' => $workspaceId,
                'branch_id' => $request->integer('branch_id'),
                'sale_number' => 'SL-'.now()->format('Ymd').'-'.str_pad((string) random_int(1, 9999), 4, '0', STR_PAD_LEFT),
                'status' => 'completed',
                'subtotal' => $subtotal,
                'tax_total' => $taxTotal,
                'discount_total' => $discountTotal,
                'grand_total' => $grandTotal,
                'items_count' => count($request->validated('items')),
                'customer_name' => $request->input('customer_name'),
                'cashier_id' => $request->user()->id,
                'completed_at' => now(),
            ]);

            foreach ($request->validated('items') as $item) {
                $lineSubtotal = (float) $item['quantity'] * (float) $item['unit_price'];
                $lineTax = $lineSubtotal * ((float) ($item['tax_rate'] ?? 0) / 100);

                SaleItem::query()->create([
                    'workspace_id' => $workspaceId,
                    'sale_id' => $sale->id,
                    'product_id' => $item['product_id'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'tax_rate' => $item['tax_rate'] ?? 0,
                    'tax_amount' => $lineTax,
                    'line_total' => $lineSubtotal + $lineTax,
                ]);
            }

            foreach ($request->validated('payments') as $payment) {
                Payment::query()->create([
                    'workspace_id' => $workspaceId,
                    'sale_id' => $sale->id,
                    'method' => $payment['method'],
                    'amount' => $payment['amount'],
                    'reference' => $payment['reference'] ?? null,
                    'paid_at' => now(),
                ]);
            }

            StockMovement::query()->where('reference_type', Sale::class)->whereNull('reference_id')->update(['reference_id' => $sale->id]);

            return $sale;
        });

        $this->auditLogger->log($request, 'sale.completed', Sale::class, $sale->id, ['sale' => $sale->toArray()]);

        return $this->success(new SaleResource($sale), 'Sale completed', 201);
    }
}


