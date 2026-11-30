<?php

use App\Http\Controllers\Api\V1\Admin\AgendaController as AdminAgendaController;
use App\Http\Controllers\Api\V1\Admin\AuditController;
use App\Http\Controllers\Api\V1\Admin\BeritaController as AdminBeritaController;
use App\Http\Controllers\Api\V1\Admin\PenggunaController;
use App\Http\Controllers\Api\V1\Admin\PengumumanController as AdminPengumumanController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Publik\BeritaController as PublikBeritaController;
use App\Http\Controllers\Api\V1\Publik\PengumumanController as PublikPengumumanController;
use App\Http\Controllers\Api\V1\Warga\AgendaController as WargaAgendaController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::prefix('publik')->name('publik.')->group(function () {
        Route::get('berita', [PublikBeritaController::class, 'index'])->name('berita.index');
        Route::get('berita/{slug}', [PublikBeritaController::class, 'show'])->name('berita.show');
        Route::get('berita/{slug}/sampul', [PublikBeritaController::class, 'sampul'])->name('berita.sampul');

        Route::get('pengumuman', [PublikPengumumanController::class, 'index'])->name('pengumuman.index');
        Route::get('pengumuman/{slug}', [PublikPengumumanController::class, 'show'])->name('pengumuman.show');
        Route::get('pengumuman/{slug}/sampul', [PublikPengumumanController::class, 'sampul'])->name('pengumuman.sampul');
    });

    Route::middleware(['auth:sanctum', 'akun.aktif'])->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::put('auth/password', [AuthController::class, 'gantiPassword']);

        Route::prefix('warga')->middleware('peran:warga')->group(function () {
            Route::get('agenda', [WargaAgendaController::class, 'index']);
            Route::get('agenda/{id}', [WargaAgendaController::class, 'show'])->whereNumber('id');
        });

        Route::prefix('admin')->where(['id' => '[0-9]+'])->middleware('peran:pengurus')->group(function () {
            Route::apiResource('agenda', AdminAgendaController::class)
                ->parameters(['agenda' => 'id'])
                ->middleware('izin:agenda.kelola');

            Route::middleware('izin:berita.kelola')->group(function () {
                Route::patch('berita/{id}/publikasi', [AdminBeritaController::class, 'publikasi']);
                Route::apiResource('berita', AdminBeritaController::class)->parameters(['berita' => 'id']);
            });

            Route::middleware('izin:pengumuman.kelola')->group(function () {
                Route::patch('pengumuman/{id}/publikasi', [AdminPengumumanController::class, 'publikasi']);
                Route::apiResource('pengumuman', AdminPengumumanController::class)->parameters(['pengumuman' => 'id']);
            });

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
