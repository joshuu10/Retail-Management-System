<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Reporting\SalesReportService;
use App\Traits\ApiResponse;
use Illuminate\Http\Response;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly SalesReportService $salesReportService)
    {
    }

    public function salesTrend(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $from = $request->input('from', now()->subDays(30)->startOfDay()->toDateTimeString());
        $to = $request->input('to', now()->endOfDay()->toDateTimeString());
        $branchId = $request->integer('branch_id') ?: null;

        return $this->success([
            'from' => $from,
            'to' => $to,
            'trend' => $this->salesReportService->dailyTrend($workspaceId, $branchId, $from, $to),
        ]);
    }

    public function exportSalesTrendCsv(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $from = $request->input('from', now()->subDays(30)->startOfDay()->toDateTimeString());
        $to = $request->input('to', now()->endOfDay()->toDateTimeString());
        $branchId = $request->integer('branch_id') ?: null;
        $rows = $this->salesReportService->dailyTrend($workspaceId, $branchId, $from, $to);

        $filename = 'sales-trend-'.now()->format('YmdHis').'.csv';
        $content = "day,transactions,revenue\n";
        foreach ($rows as $row) {
            $content .= "{$row->day},{$row->transactions},{$row->revenue}\n";
        }

        return response($content, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    public function exportSalesTrendPdf(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $from = $request->input('from', now()->subDays(30)->startOfDay()->toDateTimeString());
        $to = $request->input('to', now()->endOfDay()->toDateTimeString());
        $branchId = $request->integer('branch_id') ?: null;
        $rows = $this->salesReportService->dailyTrend($workspaceId, $branchId, $from, $to);

        $pdf = new \TCPDF();
        $pdf->SetCreator('RetailMS');
        $pdf->SetAuthor('RetailMS');
        $pdf->SetTitle('Sales Trend Report');
        $pdf->AddPage();
        $html = '<h1>Sales Trend Report</h1><p>From '.$from.' To '.$to.'</p><table border="1" cellpadding="4"><tr><th>Day</th><th>Transactions</th><th>Revenue</th></tr>';
        foreach ($rows as $row) {
            $html .= '<tr><td>'.$row->day.'</td><td>'.$row->transactions.'</td><td>'.$row->revenue.'</td></tr>';
        }
        $html .= '</table>';
        $pdf->writeHTML($html);

        return new Response($pdf->Output('sales-trend.pdf', 'S'), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="sales-trend.pdf"',
        ]);
    }
}


