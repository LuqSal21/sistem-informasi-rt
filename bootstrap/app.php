<?php

use App\Http\Middleware\EnsureActiveAccount;
use App\Http\Middleware\EnsureFeatureEnabled;
use App\Http\Middleware\EnsureHasPermission;
use App\Http\Middleware\EnsureRole;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->trustProxies(at: '*');
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : route('login'));
        $middleware->trimStrings(except: ['password_lama']);
        $middleware->alias([
            'akun.aktif' => EnsureActiveAccount::class,
            'fitur' => EnsureFeatureEnabled::class,
            'izin' => EnsureHasPermission::class,
            'peran' => EnsureRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson()
        );
        $exceptions->render(function (AuthenticationException $exception, Request $request) {
            if ($request->is('api/*')) {
                return response()->json(['message' => 'Silakan masuk terlebih dahulu.'], 401);
            }
        });
    })
    ->create();
