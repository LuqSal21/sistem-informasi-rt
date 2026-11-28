<?php

use App\Http\Controllers\Api\V1\Admin\AuditController;
use App\Http\Controllers\Api\V1\Admin\PenggunaController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::middleware(['auth:sanctum', 'akun.aktif'])->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::put('auth/password', [AuthController::class, 'gantiPassword']);

        Route::prefix('admin')->where(['id' => '[0-9]+'])->middleware('peran:pengurus')->group(function () {
            Route::middleware('izin:pengguna.kelola')->group(function () {
                Route::get('pengguna/opsi', [PenggunaController::class, 'opsi']);
                Route::apiResource('pengguna', PenggunaController::class)
                    ->parameters(['pengguna' => 'id'])
                    ->except('destroy');
                Route::post('pengguna/{id}/reset-password', [PenggunaController::class, 'resetPassword']);
            });

            Route::get('audit', [AuditController::class, 'index'])->middleware('izin:audit.lihat');
        });
    });
});
