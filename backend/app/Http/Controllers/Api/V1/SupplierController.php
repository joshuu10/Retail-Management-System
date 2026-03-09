<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreSupplierRequest;
use App\Models\Supplier;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $suppliers = Supplier::query()
            ->where('workspace_id', $workspaceId)
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = '%'.$request->string('search').'%';
                $query->where('name', 'like', $search)->orWhere('email', 'like', $search);
            })
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return $this->success($suppliers);
    }

    public function store(StoreSupplierRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        $supplier = Supplier::query()->create([
            ...$request->validated(),
            'workspace_id' => $workspaceId,
            'status' => $request->input('status', 'active'),
        ]);

        return $this->success($supplier, 'Supplier created', 201);
    }

    public function update(StoreSupplierRequest $request, Supplier $supplier)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $supplier->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $supplier->update($request->validated());

        return $this->success($supplier->fresh(), 'Supplier updated');
    }

    public function destroy(Request $request, Supplier $supplier)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $supplier->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $supplier->delete();

        return $this->success(message: 'Supplier deleted');
    }
}
