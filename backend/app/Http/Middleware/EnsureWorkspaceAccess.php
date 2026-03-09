<?php

namespace App\Http\Middleware;

use App\Models\WorkspaceMembership;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkspaceAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $workspaceId = (int) ($request->header('X-Workspace-Id') ?? $request->query('workspace_id') ?? $user->active_workspace_id);

        if (!$workspaceId) {
            return response()->json(['message' => 'Workspace context is required'], 422);
        }

        $membership = WorkspaceMembership::query()
            ->where('workspace_id', $workspaceId)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->first();

        if (!$membership) {
            return response()->json(['message' => 'Forbidden workspace access'], 403);
        }

        $branchId = $request->header('X-Branch-Id');
        $request->attributes->set('workspace_id', $workspaceId);
        $request->attributes->set('membership_id', $membership->id);
        $request->attributes->set('branch_id', $branchId ? (int) $branchId : null);

        return $next($request);
    }
}


