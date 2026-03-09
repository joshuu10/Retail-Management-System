<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreProductRequest;
use App\Http\Resources\Api\V1\ProductResource;
use App\Models\Product;
use App\Services\Auth\AuditLogger;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly AuditLogger $auditLogger)
    {
    }

    public function index(Request $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $products = Product::query()
            ->forWorkspace($workspaceId)
            ->with(['category', 'unit'])
            ->when($request->filled('search'), fn ($query) => $query->where(function ($sub) use ($request) {
                $search = '%'.$request->string('search').'%';
                $sub->where('name', 'like', $search)->orWhere('sku', 'like', $search);
            }))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->latest('id')
            ->paginate((int) $request->integer('per_page', 20));

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');

        $product = Product::query()->create([
            ...$request->validated(),
            'workspace_id' => $workspaceId,
            'status' => $request->input('status', 'active'),
            'tax_rate' => $request->input('tax_rate', 0),
            'reorder_level' => $request->input('reorder_level', 0),
            'is_medicine' => $request->boolean('is_medicine'),
            'prescription_required' => $request->boolean('prescription_required'),
        ]);

        $this->auditLogger->log($request, 'product.created', Product::class, $product->id, ['after' => $product->toArray()]);

        return $this->success(new ProductResource($product->load(['category', 'unit'])), 'Product created', 201);
    }

    public function update(StoreProductRequest $request, Product $product)
    {
        $workspaceId = (int) $request->attributes->get('workspace_id');
        if ((int) $product->workspace_id !== $workspaceId) {
            return $this->error('Not found', status: 404);
        }

        $before = $product->toArray();
        $product->update($request->validated());

        $this->auditLogger->log($request, 'product.updated', Product::class, $product->id, [
            'before' => $before,
            'after' => $product->fresh()->toArray(),
        ]);

        return $this->success(new ProductResource($product->fresh()->load(['category', 'unit'])), 'Product updated');
    }
}


