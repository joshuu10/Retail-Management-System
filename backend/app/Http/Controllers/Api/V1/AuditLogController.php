<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $logs = AuditLog::query()
            ->where('workspace_id', $workspaceId)
            ->when($request->filled('action'), fn ($q) => $q->where('action', $request->input('action')))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 30));

        return $this->success($logs);
    }
}


