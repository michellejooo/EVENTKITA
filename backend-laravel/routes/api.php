<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\Api\\EventKitaController;

Route::prefix('api')->group(function () {
    Route::get('/health', [EventKitaController::class, 'health']);
    Route::get('/auth/status', [EventKitaController::class, 'authStatus']);
    Route::post('/auth/login', [EventKitaController::class, 'login']);
    Route::post('/auth/register', [EventKitaController::class, 'register']);
    Route::post('/auth/claim-admin', [EventKitaController::class, 'claimAdmin']);
    Route::post('/auth/claim-panitia', [EventKitaController::class, 'claimPanitia']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [EventKitaController::class, 'me']);
        Route::get('/bootstrap', [EventKitaController::class, 'bootstrap']);
        Route::get('/venues', [EventKitaController::class, 'venues']);
        Route::get('/proposals', [EventKitaController::class, 'proposals']);
        Route::get('/events', [EventKitaController::class, 'events']);
        Route::post('/events', [EventKitaController::class, 'createEvent']);
        Route::put('/events/{id}', [EventKitaController::class, 'updateEvent']);
        Route::delete('/events/{id}', [EventKitaController::class, 'deleteEvent']);
        Route::post('/registrations', [EventKitaController::class, 'registerEvent']);
        Route::delete('/registrations/{id}', [EventKitaController::class, 'cancelRegistration']);
        Route::get('/documentations', [EventKitaController::class, 'documentations']);
        Route::get('/reports', [EventKitaController::class, 'reports']);
    });
});
