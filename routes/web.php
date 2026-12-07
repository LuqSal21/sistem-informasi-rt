<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    if ($request->expectsJson()) {
        return response()->json(['message' => 'Sistem Informasi RT berjalan.']);
    }

    return response()->file(public_path('index.html'), ['Content-Type' => 'text/html; charset=UTF-8']);
});
