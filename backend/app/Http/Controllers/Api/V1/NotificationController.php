<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\WorkspaceNotification;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $notifications = WorkspaceNotification::query()
            ->where('workspace_id', $workspaceId)
            ->where(function ($query) use ($request) {
                $query->whereNull('user_id')->orWhere('user_id', $request->user()->id);
            })
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($notifications);
    }

    public function markRead(Request $request, WorkspaceNotification $notification)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $notification->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $notification->update(['is_read' => true, 'read_at' => now()]);

        return $this->success($notification, 'Notification marked as read');
    }
}


