<?php

namespace App\Services\Reporting;

use App\Models\Sale;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class SalesReportService
{
    public function dailyTrend(int $workspaceId, ?int $branchId, string $from, string $to): Collection
    {
        $query = Sale::query()
            ->selectRaw('DATE(completed_at) as day, COUNT(*) as transactions, SUM(grand_total) as revenue')
            ->where('workspace_id', $workspaceId)
            ->where('status', 'completed')
            ->whereBetween('completed_at', [$from, $to]);

        if ($branchId) {
            $query->where('branch_id', $branchId);
        }

        return $query
            ->groupBy(DB::raw('DATE(completed_at)'))
            ->orderBy('day')
            ->get();
    }
}


