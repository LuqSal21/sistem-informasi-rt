<?php

use App\Http\Controllers\Api\V1\Admin\AgendaController as AdminAgendaController;
use App\Http\Controllers\Api\V1\Admin\AuditController;
use App\Http\Controllers\Api\V1\Admin\BeritaController as AdminBeritaController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\FasilitasController as AdminFasilitasController;
use App\Http\Controllers\Api\V1\Admin\IuranAturanController;
use App\Http\Controllers\Api\V1\Admin\IuranPembayaranController;
use App\Http\Controllers\Api\V1\Admin\IuranTagihanController;
use App\Http\Controllers\Api\V1\Admin\KategoriTransaksiController;
use App\Http\Controllers\Api\V1\Admin\PengaduanController as AdminPengaduanController;
use App\Http\Controllers\Api\V1\Admin\PengaturanController;
use App\Http\Controllers\Api\V1\Admin\PenggunaController;
use App\Http\Controllers\Api\V1\Admin\PengumumanController as AdminPengumumanController;
use App\Http\Controllers\Api\V1\Admin\PengurusController;
use App\Http\Controllers\Api\V1\Admin\PropertiController;
use App\Http\Controllers\Api\V1\Admin\SaldoAwalController;
use App\Http\Controllers\Api\V1\Admin\TransaksiController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Publik\BerandaController as PublikBerandaController;
use App\Http\Controllers\Api\V1\Publik\BeritaController as PublikBeritaController;
use App\Http\Controllers\Api\V1\Publik\FasilitasController as PublikFasilitasController;
use App\Http\Controllers\Api\V1\Publik\FotoKontenController;
use App\Http\Controllers\Api\V1\Publik\KeuanganController as PublikKeuanganController;
use App\Http\Controllers\Api\V1\Publik\PengumumanController as PublikPengumumanController;
use App\Http\Controllers\Api\V1\Publik\ProfilController;
use App\Http\Controllers\Api\V1\Warga\AgendaController as WargaAgendaController;
use App\Http\Controllers\Api\V1\Warga\BerandaController;
use App\Http\Controllers\Api\V1\Warga\IuranController as WargaIuranController;
use App\Http\Controllers\Api\V1\Warga\KeuanganController as WargaKeuanganController;
use App\Http\Controllers\Api\V1\Warga\PengaduanController as WargaPengaduanController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('auth/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

    Route::prefix('publik')->name('publik.')->group(function () {
        Route::get('beranda', [PublikBerandaController::class, 'index'])->name('beranda.index');
        Route::get('profil', [ProfilController::class, 'show'])->name('profil.show');
        Route::get('fasilitas', [PublikFasilitasController::class, 'index'])->name('fasilitas.index');
        Route::get('foto/{jenis}/{id}', FotoKontenController::class)
            ->whereIn('jenis', ['fasilitas', 'pengurus'])->whereNumber('id')->name('foto-konten');

        Route::get('berita', [PublikBeritaController::class, 'index'])->name('berita.index');
        Route::get('berita/{slug}', [PublikBeritaController::class, 'show'])->name('berita.show');
        Route::get('berita/{slug}/sampul', [PublikBeritaController::class, 'sampul'])->name('berita.sampul');

        Route::get('pengumuman', [PublikPengumumanController::class, 'index'])->name('pengumuman.index');
        Route::get('pengumuman/{slug}', [PublikPengumumanController::class, 'show'])->name('pengumuman.show');
        Route::get('pengumuman/{slug}/sampul', [PublikPengumumanController::class, 'sampul'])->name('pengumuman.sampul');
        Route::get('keuangan/ringkasan', [PublikKeuanganController::class, 'ringkasan'])->name('keuangan.ringkasan');
    });

    Route::middleware(['auth:sanctum', 'akun.aktif'])->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);
        Route::put('auth/password', [AuthController::class, 'gantiPassword']);

        Route::get('admin/keuangan/transaksi/{id}/bukti', [TransaksiController::class, 'bukti'])
            ->whereNumber('id')
            ->name('transaksi.bukti');

        Route::prefix('admin')->where(['id' => '[0-9]+'])->middleware('peran:pengurus')->group(function () {
            Route::prefix('keuangan')->group(function () {
                Route::middleware('izin:keuangan.lihat,transaksi.catat,transaksi.ubah,keuangan.atur')->group(function () {
                    Route::get('transaksi', [TransaksiController::class, 'index']);
                    Route::get('transaksi/{id}', [TransaksiController::class, 'show'])->whereNumber('id');
                    Route::get('ringkasan', [TransaksiController::class, 'ringkasan']);
                    Route::get('kategori', [KategoriTransaksiController::class, 'index']);
                    Route::get('saldo-awal', [SaldoAwalController::class, 'show']);
                });

                Route::post('transaksi', [TransaksiController::class, 'store'])
                    ->middleware('izin:transaksi.catat');
                Route::put('transaksi/{id}', [TransaksiController::class, 'update'])
                    ->whereNumber('id')
                    ->middleware('izin:transaksi.ubah');
                Route::delete('transaksi/{id}', [TransaksiController::class, 'destroy'])
                    ->whereNumber('id')
                    ->middleware('izin:transaksi.ubah');

                Route::middleware('izin:keuangan.atur')->group(function () {
                    Route::put('saldo-awal', [SaldoAwalController::class, 'update']);
                    Route::post('kategori', [KategoriTransaksiController::class, 'store']);
                    Route::put('kategori/{id}', [KategoriTransaksiController::class, 'update'])->whereNumber('id');
                    Route::delete('kategori/{id}', [KategoriTransaksiController::class, 'destroy'])->whereNumber('id');
                });
            });
        });

        Route::prefix('warga')->middleware('peran:warga')->group(function () {
            Route::get('beranda', [BerandaController::class, 'index']);
            Route::get('iuran/ringkasan', [BerandaController::class, 'iuran']);
            Route::get('pengaduan', [WargaPengaduanController::class, 'index']);
            Route::post('pengaduan', [WargaPengaduanController::class, 'store']);
            Route::get('pengaduan/{id}', [WargaPengaduanController::class, 'show'])->whereNumber('id');

            Route::get('agenda', [WargaAgendaController::class, 'index']);
            Route::get('agenda/{id}', [WargaAgendaController::class, 'show'])->whereNumber('id');
            Route::get('iuran', [WargaIuranController::class, 'index']);
            Route::post('iuran/{id}/pembayaran', [WargaIuranController::class, 'lapor'])->whereNumber('id');
            Route::get('keuangan/transaksi', [WargaKeuanganController::class, 'index']);
            Route::get('keuangan/kategori', [WargaKeuanganController::class, 'kategori']);
        });

        Route::prefix('admin')->where(['id' => '[0-9]+'])->middleware('peran:pengurus')->group(function () {
            Route::get('dashboard', [DashboardController::class, 'index']);

            Route::prefix('properti')->middleware(['fitur:properti', 'izin:properti.kelola'])->group(function () {
                Route::get('/', [PropertiController::class, 'index']);
                Route::post('/', [PropertiController::class, 'store']);
                Route::put('{id}', [PropertiController::class, 'update'])->whereNumber('id');
                Route::delete('{id}', [PropertiController::class, 'destroy'])->whereNumber('id');
            });

            Route::prefix('iuran')->middleware('izin:iuran.kelola')->group(function () {
                Route::get('aturan', [IuranAturanController::class, 'index']);
                Route::post('aturan', [IuranAturanController::class, 'store']);
                Route::put('aturan/{id}', [IuranAturanController::class, 'update'])->whereNumber('id');
                Route::delete('aturan/{id}', [IuranAturanController::class, 'destroy'])->whereNumber('id');

                Route::get('tagihan/opsi', [IuranTagihanController::class, 'opsi']);
                Route::get('tagihan', [IuranTagihanController::class, 'index']);
                Route::post('tagihan', [IuranTagihanController::class, 'store']);
                Route::delete('tagihan/{id}', [IuranTagihanController::class, 'destroy'])->whereNumber('id');

                Route::get('pembayaran', [IuranPembayaranController::class, 'index']);
                Route::post('tagihan/{id}/pembayaran', [IuranPembayaranController::class, 'store'])->whereNumber('id');
                Route::post('tagihan/{id}/pembayaran-beberapa', [IuranTagihanController::class, 'bayarBeberapa'])->whereNumber('id');
                Route::post('pembayaran/{id}/verifikasi', [IuranPembayaranController::class, 'verifikasi'])->whereNumber('id');
                Route::post('pembayaran/{id}/tolak', [IuranPembayaranController::class, 'tolak'])->whereNumber('id');
                Route::get('pembayaran/{id}/bukti', [IuranPembayaranController::class, 'bukti'])
                    ->whereNumber('id')
                    ->name('iuran.pembayaran.bukti');
            });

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

            Route::middleware('izin:konten.kelola')->group(function () {
                Route::get('pengaturan', [PengaturanController::class, 'show']);
                Route::put('pengaturan', [PengaturanController::class, 'update']);
                Route::post('pengaturan/media', [PengaturanController::class, 'media']);
                Route::apiResource('fasilitas', AdminFasilitasController::class)->parameters(['fasilitas' => 'id']);
                Route::apiResource('pengurus', PengurusController::class)->parameters(['pengurus' => 'id']);
            });

            Route::middleware('izin:pengaduan.kelola')->group(function () {
                Route::get('pengaduan', [AdminPengaduanController::class, 'index']);
                Route::get('pengaduan/{id}', [AdminPengaduanController::class, 'show']);
                Route::put('pengaduan/{id}', [AdminPengaduanController::class, 'update']);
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
