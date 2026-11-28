<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Memisahkan area warga dan pengurus.
 * Pemakaian: ->middleware('peran:warga') atau ->middleware('peran:pengurus')
 */
class EnsureRole
{
    public function handle(Request $request, Closure $next, string $jenis): Response
    {
        $user = $request->user();

        $lolos = $user && match ($jenis) {
            'warga' => $user->isWarga(),
            'pengurus' => $user->isPengurus(),
            default => false,
        };

        if (! $lolos) {
            abort(403, $jenis === 'warga'
                ? 'Halaman ini khusus warga. Akun pengurus tidak dapat mengaksesnya.'
                : 'Halaman ini khusus pengurus. Akun warga tidak dapat mengaksesnya.');
        }

        return $next($request);
    }
}
