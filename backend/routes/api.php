<?php

use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\ConsultationController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\MedicalRecordController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\SpecialtyController;
use Illuminate\Support\Facades\Route;

Route::post('/connexion', [AuthController::class, 'login']);
Route::post('/inscription', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/moi', [AuthController::class, 'me']);
    Route::patch('/profil', [AuthController::class, 'updateProfile']);
    Route::post('/deconnexion', [AuthController::class, 'logout']);
    Route::get('/tableau-de-bord', [DashboardController::class, 'index']);

    Route::get('/specialites', [SpecialtyController::class, 'index']);
    Route::middleware('role:administrateur')->group(function () {
        Route::post('/specialites', [SpecialtyController::class, 'store']);
        Route::put('/specialites/{specialty}', [SpecialtyController::class, 'update']);
        Route::patch('/specialites/{specialty}', [SpecialtyController::class, 'update']);
        Route::delete('/specialites/{specialty}', [SpecialtyController::class, 'destroy']);
    });

    Route::get('/medecins', [DoctorController::class, 'index']);
    Route::middleware('role:administrateur')->group(function () {
        Route::post('/medecins', [DoctorController::class, 'store']);
        Route::put('/medecins/{medecin}', [DoctorController::class, 'update']);
        Route::patch('/medecins/{medecin}', [DoctorController::class, 'update']);
        Route::delete('/medecins/{medecin}', [DoctorController::class, 'destroy']);
        Route::get('/patients', [PatientController::class, 'index']);
        Route::post('/patients', [PatientController::class, 'store']);
        Route::put('/patients/{patient}', [PatientController::class, 'update']);
        Route::patch('/patients/{patient}', [PatientController::class, 'update']);
        Route::delete('/patients/{patient}', [PatientController::class, 'destroy']);
    });

    Route::middleware('role:administrateur,medecin')->get('/patients-medecin', [PatientController::class, 'index']);

    Route::get('/disponibilites', [AvailabilityController::class, 'index']);
    Route::middleware('role:administrateur,medecin')->group(function () {
        Route::post('/disponibilites', [AvailabilityController::class, 'store']);
        Route::put('/disponibilites/{availability}', [AvailabilityController::class, 'update']);
        Route::patch('/disponibilites/{availability}', [AvailabilityController::class, 'update']);
        Route::delete('/disponibilites/{availability}', [AvailabilityController::class, 'destroy']);
    });

    Route::get('/rendez-vous', [AppointmentController::class, 'index']);
    Route::post('/rendez-vous', [AppointmentController::class, 'store']);
    Route::middleware('role:administrateur,medecin')->patch('/rendez-vous/{appointment}/statut', [AppointmentController::class, 'updateStatus']);
    Route::middleware('role:administrateur')->delete('/rendez-vous/{appointment}', [AppointmentController::class, 'destroy']);

    Route::get('/dossiers-medicaux', [MedicalRecordController::class, 'index']);
    Route::get('/dossiers-medicaux/{medicalRecord}/pdf', [MedicalRecordController::class, 'downloadPdf']);
    Route::middleware('role:administrateur,medecin')->patch('/dossiers-medicaux/{medicalRecord}', [MedicalRecordController::class, 'update']);

    Route::get('/consultations', [ConsultationController::class, 'index']);
    Route::middleware('role:administrateur,medecin')->post('/consultations', [ConsultationController::class, 'store']);
    Route::middleware('role:administrateur,medecin')->patch('/consultations/{consultation}', [ConsultationController::class, 'update']);
    Route::middleware('role:administrateur,medecin')->post('/consultations/{consultation}/ordonnances', [ConsultationController::class, 'addPrescription']);
    Route::get('/ordonnances/{prescription}/pdf', [ConsultationController::class, 'downloadPrescription']);
});
