<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Availability;
use App\Models\DoctorProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class DoctorController extends Controller
{
    public function index()
    {
        return User::with(['profilMedecin.specialite'])
            ->where('role', 'medecin')
            ->where('actif', true)
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'telephone', 'role', 'actif']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'telephone' => ['nullable', 'string', 'max:30'],
            'specialty_id' => ['required', 'exists:specialties,id'],
            'numero_ordre' => ['required', 'string', 'max:80', 'unique:doctor_profiles,numero_ordre'],
            'adresse_cabinet' => ['required', 'string', 'max:255'],
            'duree_consultation' => ['required', 'integer', 'min:15', 'max:120'],
            'tarif_consultation' => ['required', 'numeric', 'min:0'],
        ]);

        $medecin = DB::transaction(function () use ($data) {
            $medecin = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'role' => 'medecin',
                'password' => Hash::make('password'),
            ]);

            DoctorProfile::create([
                'user_id' => $medecin->id,
                'specialty_id' => $data['specialty_id'],
                'numero_ordre' => $data['numero_ordre'],
                'adresse_cabinet' => $data['adresse_cabinet'],
                'duree_consultation' => $data['duree_consultation'],
                'tarif_consultation' => $data['tarif_consultation'],
            ]);

            foreach ([1, 2, 3, 4, 5] as $jour) {
                Availability::create([
                    'doctor_id' => $medecin->id,
                    'jour_semaine' => $jour,
                    'heure_debut' => '09:00',
                    'heure_fin' => '17:00',
                ]);
            }

            return $medecin;
        });

        return response()->json([
            'message' => 'Médecin ajouté avec succès.',
            'medecin' => $medecin->load('profilMedecin.specialite'),
        ], 201);
    }

    public function update(Request $request, User $medecin)
    {
        abort_unless($medecin->role === 'medecin', 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($medecin->id)],
            'telephone' => ['nullable', 'string', 'max:30'],
            'actif' => ['boolean'],
            'specialty_id' => ['required', 'exists:specialties,id'],
            'numero_ordre' => ['required', 'string', 'max:80', Rule::unique('doctor_profiles', 'numero_ordre')->ignore($medecin->profilMedecin?->id)],
            'adresse_cabinet' => ['required', 'string', 'max:255'],
            'duree_consultation' => ['required', 'integer', 'min:15', 'max:120'],
            'tarif_consultation' => ['required', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($data, $medecin) {
            $medecin->update([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'actif' => $data['actif'] ?? true,
            ]);

            $medecin->profilMedecin()->updateOrCreate(
                ['user_id' => $medecin->id],
                [
                    'specialty_id' => $data['specialty_id'],
                    'numero_ordre' => $data['numero_ordre'],
                    'adresse_cabinet' => $data['adresse_cabinet'],
                    'duree_consultation' => $data['duree_consultation'],
                    'tarif_consultation' => $data['tarif_consultation'],
                ]
            );
        });

        return response()->json([
            'message' => 'Médecin mis à jour avec succès.',
            'medecin' => $medecin->fresh('profilMedecin.specialite'),
        ]);
    }

    public function destroy(User $medecin)
    {
        abort_unless($medecin->role === 'medecin', 404);
        $medecin->delete();

        return response()->json(['message' => 'Médecin supprimé avec succès.']);
    }
}
