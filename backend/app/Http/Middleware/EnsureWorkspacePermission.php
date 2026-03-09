<?php

namespace App\Http\Middleware;

use App\Models\WorkspaceMembership;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkspacePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $membershipId = $request->attributes->get('membership_id');
        $membership = WorkspaceMembership::query()->with('roles.permissions')->find($membershipId);

        if (!$membership || !$membership->hasPermission($permission)) {
            return response()->json(['message' => 'Insufficient permission'], 403);
        }

        return $next($request);
    }
}


