<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreWorkspaceRequest;
use App\Http\Resources\Api\V1\WorkspaceResource;
use App\Models\Branch;
use App\Models\Workspace;
use App\Models\WorkspaceMembership;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class WorkspaceController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaces = Workspace::query()
            ->whereIn('id', $request->user()->memberships()->pluck('workspace_id'))
            ->latest()
            ->get();

        return $this->success(WorkspaceResource::collection($workspaces));
    }

    public function store(StoreWorkspaceRequest $request)
    {
        $workspace = Workspace::query()->create([
            'name' => $request->name,
            'slug' => Str::slug($request->name).'-'.Str::lower(Str::random(6)),
            'business_type' => $request->business_type,
            'currency' => $request->currency,
            'timezone' => $request->timezone,
            'locale' => $request->locale,
            'settings' => [
                'receipt_footer' => 'Thank you for your business.',
                'theme' => 'system',
            ],
        ]);

        WorkspaceMembership::query()->create([
            'workspace_id' => $workspace->id,
            'user_id' => $request->user()->id,
            'title' => 'Workspace Owner',
            'status' => 'active',
        ]);

        Branch::query()->create([
            'workspace_id' => $workspace->id,
            'name' => 'Main Branch',
            'code' => 'MAIN',
            'status' => 'active',
            'is_primary' => true,
        ]);

        $request->user()->forceFill(['active_workspace_id' => $workspace->id])->save();

        return $this->success(new WorkspaceResource($workspace), 'Workspace created', 201);
    }

    public function switch(Request $request, Workspace $workspace)
    {
        $exists = WorkspaceMembership::query()
            ->where('workspace_id', $workspace->id)
            ->where('user_id', $request->user()->id)
            ->where('status', 'active')
            ->exists();

        if (!$exists) {
            return $this->error('Workspace access denied', status: 403);
        }

        $request->user()->forceFill(['active_workspace_id' => $workspace->id])->save();

        return $this->success(new WorkspaceResource($workspace), 'Workspace switched');
    }
}


