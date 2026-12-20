<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MachineController;
use App\Http\Controllers\BookingPaymentController;

// Student Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/student-login', [AuthController::class, 'studentLogin']);

// Machine Management
Route::get('/machines', [MachineController::class, 'index']);
Route::put('/machines/{id}/status', [MachineController::class, 'updateStatus']);
Route::post('/machines', [MachineController::class, 'store']);
Route::delete('/machines/{id}', [MachineController::class, 'destroy']);
Route::put('/machines/{id}', [MachineController::class, 'update']);

// Booking and Payment
Route::post('/student-bookings', [BookingPaymentController::class, 'store']);
Route::put('/student-bookings/{id}/cancel', [BookingPaymentController::class, 'cancel']);