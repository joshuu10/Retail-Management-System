<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Sale;
use App\Models\Stock;
use App\Models\WorkspaceNotification;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $todaySales = Sale::query()->where('workspace_id', $workspaceId)->whereDate('completed_at', now()->toDateString());

        $payload = [
            'today_sales_total' => (float) $todaySales->sum('grand_total'),
            'today_transactions' => (int) $todaySales->count(),
            'products_count' => Product::query()->where('workspace_id', $workspaceId)->count(),
            'low_stock_count' => Stock::query()
                ->join('products', 'products.id', '=', 'stocks.product_id')
                ->where('stocks.workspace_id', $workspaceId)
                ->whereColumn('stocks.quantity', '<=', 'products.reorder_level')
                ->count(),
            'alerts_count' => WorkspaceNotification::query()
                ->where('workspace_id', $workspaceId)
                ->where('is_read', false)
                ->count(),
            'recent_sales' => Sale::query()
                ->where('workspace_id', $workspaceId)
                ->latest('id')
                ->limit(10)
                ->get(['id', 'sale_number', 'grand_total', 'completed_at', 'status']),
        ];

        return $this->success($payload);
    }
}


