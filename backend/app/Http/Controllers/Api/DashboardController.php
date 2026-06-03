<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\MedicalRecord;
use App\Models\Specialty;
use App\Models\User;

class DashboardController extends Controller
{
    public function index()
    {
        $user = request()->user();

        if ($user->role === 'patient') {
            return response()->json([
                'statistiques' => [
                    'mes_rendez_vous' => Appointment::where('patient_id', $user->id)->count(),
                    'mes_consultations' => Consultation::whereHas('rendezVous', fn ($query) => $query->where('patient_id', $user->id))->count(),
                    'medecins_disponibles' => User::where('role', 'medecin')->where('actif', true)->count(),
                ],
                'prochains_rendez_vous' => Appointment::with(['medecin:id,name,email,telephone'])
                    ->where('patient_id', $user->id)
                    ->whereIn('statut', ['en_attente', 'confirme'])
                    ->orderBy('date_heure')
                    ->limit(6)
                    ->get(),
                'medecins' => User::with('profilMedecin.specialite')
                    ->where('role', 'medecin')
                    ->where('actif', true)
                    ->orderBy('name')
                    ->get(['id', 'name', 'email', 'telephone', 'role', 'actif']),
            ]);
        }

        if ($user->role === 'medecin') {
            return response()->json([
                'statistiques' => [
                    'mes_rendez_vous' => Appointment::where('doctor_id', $user->id)->count(),
                    'mes_patients' => Appointment::where('doctor_id', $user->id)->distinct('patient_id')->count('patient_id'),
                    'mes_consultations' => Consultation::whereHas('rendezVous', fn ($query) => $query->where('doctor_id', $user->id))->count(),
                ],
                'prochains_rendez_vous' => Appointment::with(['patient:id,name,email,telephone'])
                    ->where('doctor_id', $user->id)
                    ->whereIn('statut', ['en_attente', 'confirme'])
                    ->orderBy('date_heure')
                    ->limit(6)
                    ->get(),
                'medecins' => collect([$user->load('profilMedecin.specialite')]),
            ]);
        }

        return response()->json([
            'statistiques' => [
                'patients' => User::where('role', 'patient')->count(),
                'medecins' => User::where('role', 'medecin')->count(),
                'rendez_vous' => Appointment::count(),
                'consultations' => Consultation::count(),
                'dossiers_medicaux' => MedicalRecord::count(),
                'specialites' => Specialty::count(),
            ],
            'prochains_rendez_vous' => Appointment::with(['patient:id,name,email,telephone', 'medecin:id,name,email,telephone'])
                ->whereIn('statut', ['en_attente', 'confirme'])
                ->orderBy('date_heure')
                ->limit(6)
                ->get(),
            'medecins' => User::with('profilMedecin.specialite')
                ->where('role', 'medecin')
                ->where('actif', true)
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'telephone', 'role', 'actif']),
        ]);
    }
}
