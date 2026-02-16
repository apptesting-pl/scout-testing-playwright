<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ScoutController;
use App\Http\Controllers\OperatorController;
use App\Http\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn() => redirect()->route('login'));
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.submit');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

Route::middleware('jwt.auth')->group(function () {

    Route::middleware('role:SCOUT')->prefix('scout')->name('scout.')->group(function () {
        Route::get('/dashboard', [ScoutController::class, 'dashboard'])->name('dashboard');
        Route::get('/event/{eventId}', [ScoutController::class, 'eventEntry'])->name('event');
        Route::post('/event/{eventId}/entries', [ScoutController::class, 'submitEntry'])->name('entry.submit');
        Route::put('/event/{eventId}/status', [ScoutController::class, 'updateStatus'])->name('event.status');
        Route::get('/api/events/{eventId}/timeline', [ScoutController::class, 'apiTimeline'])->name('api.timeline');
        Route::get('/api/events/{eventId}/scores', [ScoutController::class, 'apiScores'])->name('api.scores');
    });

    Route::middleware('role:OPERATOR,ADMIN')->prefix('operator')->name('operator.')->group(function () {
        Route::get('/dashboard', [OperatorController::class, 'dashboard'])->name('dashboard');
        Route::get('/event/{eventId}', [OperatorController::class, 'eventDetail'])->name('event');
        Route::put('/entries/{entryId}/confirm', [OperatorController::class, 'confirmEntry'])->name('entry.confirm');
        Route::post('/event/{eventId}/summary', [OperatorController::class, 'summary'])->name('summary.create');
        Route::put('/summaries/{summaryId}/approve', [OperatorController::class, 'approveSummary'])->name('summary.approve');
        Route::get('/api/scores/live', [OperatorController::class, 'apiLiveScores'])->name('api.live-scores');
        Route::get('/api/events/live', [OperatorController::class, 'apiLiveEvents'])->name('api.live-events');
        Route::get('/api/events/{eventId}/timeline', [OperatorController::class, 'apiTimeline'])->name('api.timeline');
        Route::get('/api/events/{eventId}/scores', [OperatorController::class, 'apiScores'])->name('api.scores');
    });

    Route::middleware('role:ADMIN')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard'])->name('dashboard');
        Route::get('/users', [AdminController::class, 'users'])->name('users');
        Route::post('/users', [AdminController::class, 'createUser'])->name('users.create');
        Route::get('/events', [AdminController::class, 'events'])->name('events');
        Route::post('/events', [AdminController::class, 'createEvent'])->name('events.create');
        Route::get('/audit-log', [AdminController::class, 'auditLog'])->name('audit-log');
    });
});
