<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'application' => 'MediGestion',
        'type' => 'API Laravel',
        'statut' => 'opérationnel',
        'frontend' => 'http://127.0.0.1:3000',
    ]);
});
