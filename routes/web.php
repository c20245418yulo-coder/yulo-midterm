<?php

use App\Http\Controllers\PropertyController;
use App\Http\Controllers\ViewingAppointmentController;
use App\Models\Property;
use App\Models\ViewingAppointment;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('dashboard', [
            'propertyCount' => Property::count(),
            'appointmentCount' => ViewingAppointment::count(),
            'recentProperties' => Property::with('agent:id,agent_name')
                ->latest()
                ->take(5)
                ->get(['id', 'property_code', 'property_type', 'listing_price', 'image_path', 'agent_id']),
            'recentAppointments' => ViewingAppointment::with([
                'client:id,client_name',
                'property:id,property_code',
                'agent:id,agent_name',
            ])
                ->latest('viewing_date')
                ->latest('viewing_time')
                ->take(5)
                ->get(['id', 'client_id', 'property_id', 'agent_id', 'viewing_date', 'viewing_time', 'viewing_status']),
        ]);
    })->name('dashboard');

    Route::resource('properties', PropertyController::class)
        ->only(['index', 'create', 'show', 'edit', 'store', 'update']);

    Route::resource('viewing-appointments', ViewingAppointmentController::class)
        ->only(['index', 'create', 'store', 'update']);
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
