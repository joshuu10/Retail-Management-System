<?php

namespace App\Services\Auth;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditLogger
{
    public function log(Request $request, string $action, string $entityType, int|string|null $entityId, array $changes = []): void
    {
        AuditLog::query()->create([
            'workspace_id' => $request->attributes->get('workspace_id'),
            'branch_id' => $request->attributes->get('branch_id'),
            'actor_id' => optional($request->user())->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
            'changes' => $changes,
        ]);
    }
}


