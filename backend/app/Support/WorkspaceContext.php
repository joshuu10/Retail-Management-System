<?php

namespace App\Support;

use App\Models\Workspace;
use Illuminate\Http\Request;

class WorkspaceContext
{
    public function workspaceId(Request $request): ?int
    {
        return $request->attributes->get('workspace_id');
    }

    public function branchId(Request $request): ?int
    {
        return $request->attributes->get('branch_id');
    }

    public function workspace(Request $request): ?Workspace
    {
        $workspaceId = $this->workspaceId($request);
        if (!$workspaceId) {
            return null;
        }

        return Workspace::query()->find($workspaceId);
    }
}


