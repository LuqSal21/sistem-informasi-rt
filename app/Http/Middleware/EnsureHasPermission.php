<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Pemakaian: ->middleware('izin:transaksi.catat,transaksi.ubah')
 * Lolos bila pengguna memiliki salah satu izin yang disebutkan.
 */
class EnsureHasPermission
{
    public function handle(Request $request, Closure $next, string ...$izin): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            abort(401, 'Silakan masuk terlebih dahulu.');
        }

        foreach ($izin as $satu) {
            if ($user->hasPermission($satu)) {
                return $next($request);
            }
        }

        abort(403, 'Anda tidak memiliki izin untuk tindakan ini.');
    }
}
