<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use App\Models\PatientProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    public function index()
    {
        $query = User::with(['profilPatient'])->where('role', 'patient');
        $user = request()->user();

        if ($user->role === 'medecin') {
            $patientIds = \App\Models\Appointment::where('doctor_id', $user->id)->pluck('patient_id');
            $query->whereIn('id', $patientIds);
        }

        return $query->orderBy('name')->get(['id', 'name', 'email', 'telephone', 'role', 'actif']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'telephone' => ['nullable', 'string', 'max:30'],
            'date_naissance' => ['nullable', 'date'],
            'sexe' => ['nullable', Rule::in(['femme', 'homme'])],
            'adresse' => ['nullable', 'string', 'max:255'],
            'groupe_sanguin' => ['nullable', 'string', 'max:5'],
        ]);

        $patient = DB::transaction(function () use ($data) {
            $patient = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'role' => 'patient',
                'password' => Hash::make('password'),
            ]);

            PatientProfile::create([
                'user_id' => $patient->id,
                'date_naissance' => $data['date_naissance'] ?? null,
                'sexe' => $data['sexe'] ?? null,
                'adresse' => $data['adresse'] ?? null,
                'groupe_sanguin' => $data['groupe_sanguin'] ?? null,
            ]);

            MedicalRecord::create(['patient_id' => $patient->id]);

            return $patient;
        });

        return response()->json([
            'message' => 'Patient ajouté avec succès.',
            'patient' => $patient->load('profilPatient'),
        ], 201);
    }

    public function update(Request $request, User $patient)
    {
        abort_unless($patient->role === 'patient', 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($patient->id)],
            'telephone' => ['nullable', 'string', 'max:30'],
            'actif' => ['boolean'],
            'date_naissance' => ['nullable', 'date'],
            'sexe' => ['nullable', Rule::in(['femme', 'homme'])],
            'adresse' => ['nullable', 'string', 'max:255'],
            'groupe_sanguin' => ['nullable', 'string', 'max:5'],
        ]);

        DB::transaction(function () use ($data, $patient) {
            $patient->update([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'actif' => $data['actif'] ?? true,
            ]);

            $patient->profilPatient()->updateOrCreate(
                ['user_id' => $patient->id],
                [
                    'date_naissance' => $data['date_naissance'] ?? null,
                    'sexe' => $data['sexe'] ?? null,
                    'adresse' => $data['adresse'] ?? null,
                    'groupe_sanguin' => $data['groupe_sanguin'] ?? null,
                ]
            );

            MedicalRecord::firstOrCreate(['patient_id' => $patient->id]);
        });

        return response()->json([
            'message' => 'Patient mis à jour avec succès.',
            'patient' => $patient->fresh('profilPatient'),
        ]);
    }

    public function destroy(User $patient)
    {
        abort_unless($patient->role === 'patient', 404);
        $patient->delete();

        return response()->json(['message' => 'Patient supprimé avec succès.']);
    }
}
