<?php

use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\InventoryController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PersonnelController;
use App\Http\Controllers\Api\V1\PurchaseController;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\SaleController;
use App\Http\Controllers\Api\V1\SupplierController;
use App\Http\Controllers\Api\V1\WorkspaceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/register', [AuthController::class, 'register']);
    Route::post('auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/sessions', [AuthController::class, 'sessions']);

        Route::get('workspaces', [WorkspaceController::class, 'index']);
        Route::post('workspaces', [WorkspaceController::class, 'store']);
        Route::post('workspaces/{workspace}/switch', [WorkspaceController::class, 'switch']);

        Route::middleware('workspace.access')->group(function () {
            Route::get('dashboard', [DashboardController::class, 'index']);

            Route::get('products', [ProductController::class, 'index']);
            Route::post('products', [ProductController::class, 'store'])->middleware('workspace.permission:catalog.write');
            Route::put('products/{product}', [ProductController::class, 'update'])->middleware('workspace.permission:catalog.write');

            Route::get('inventory/stocks', [InventoryController::class, 'stocks']);
            Route::post('inventory/adjustments', [InventoryController::class, 'adjust'])->middleware('workspace.permission:inventory.adjust');
            Route::get('inventory/movements', [InventoryController::class, 'movements']);

            Route::get('sales', [SaleController::class, 'index']);
            Route::post('sales', [SaleController::class, 'store'])->middleware('workspace.permission:sales.create');

            Route::get('suppliers', [SupplierController::class, 'index']);
            Route::post('suppliers', [SupplierController::class, 'store'])->middleware('workspace.permission:catalog.write');
            Route::put('suppliers/{supplier}', [SupplierController::class, 'update'])->middleware('workspace.permission:catalog.write');
            Route::delete('suppliers/{supplier}', [SupplierController::class, 'destroy'])->middleware('workspace.permission:catalog.write');

            Route::get('purchases', [PurchaseController::class, 'index']);
            Route::post('purchases', [PurchaseController::class, 'store'])->middleware('workspace.permission:inventory.adjust');
            Route::put('purchases/{purchase}', [PurchaseController::class, 'update'])->middleware('workspace.permission:inventory.adjust');
            Route::delete('purchases/{purchase}', [PurchaseController::class, 'destroy'])->middleware('workspace.permission:inventory.adjust');

            Route::get('personnel/employees', [PersonnelController::class, 'employees']);
            Route::post('personnel/employees', [PersonnelController::class, 'storeEmployee'])->middleware('workspace.permission:settings.write');
            Route::put('personnel/employees/{employee}', [PersonnelController::class, 'updateEmployee'])->middleware('workspace.permission:settings.write');
            Route::delete('personnel/employees/{employee}', [PersonnelController::class, 'destroyEmployee'])->middleware('workspace.permission:settings.write');
            Route::get('personnel/shifts', [PersonnelController::class, 'shifts']);
            Route::post('personnel/shifts', [PersonnelController::class, 'storeShift'])->middleware('workspace.permission:settings.write');
            Route::put('personnel/shifts/{shift}', [PersonnelController::class, 'updateShift'])->middleware('workspace.permission:settings.write');
            Route::delete('personnel/shifts/{shift}', [PersonnelController::class, 'destroyShift'])->middleware('workspace.permission:settings.write');
            Route::get('personnel/attendances', [PersonnelController::class, 'attendances']);
            Route::post('personnel/attendances', [PersonnelController::class, 'storeAttendance'])->middleware('workspace.permission:settings.write');
            Route::put('personnel/attendances/{attendance}', [PersonnelController::class, 'updateAttendance'])->middleware('workspace.permission:settings.write');
            Route::delete('personnel/attendances/{attendance}', [PersonnelController::class, 'destroyAttendance'])->middleware('workspace.permission:settings.write');
            Route::get('personnel/performance', [PersonnelController::class, 'performance']);

            Route::get('reports/sales-trend', [ReportController::class, 'salesTrend']);
            Route::get('reports/sales-trend/export/csv', [ReportController::class, 'exportSalesTrendCsv']);
            Route::get('reports/sales-trend/export/pdf', [ReportController::class, 'exportSalesTrendPdf']);

            Route::get('notifications', [NotificationController::class, 'index']);
            Route::patch('notifications/{notification}/read', [NotificationController::class, 'markRead']);

            Route::get('audit-logs', [AuditLogController::class, 'index'])->middleware('workspace.permission:audit.read');
        });
    });
});


