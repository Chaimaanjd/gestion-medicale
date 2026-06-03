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
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Les identifiants sont incorrects.'],
            ]);
        }

        if (! $user->actif) {
            return response()->json([
                'message' => 'Ce compte est désactivé. Veuillez contacter l’administrateur.',
            ], 403);
        }

        $user->tokens()->delete();

        return response()->json([
            'message' => 'Connexion réussie.',
            'token' => $user->createToken('plateforme-medicale')->plainTextToken,
            'utilisateur' => $user->load(['profilMedecin.specialite', 'profilPatient']),
        ]);
    }

    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'telephone' => ['required', 'string', 'max:30'],
            'date_naissance' => ['nullable', 'date', 'before:today'],
            'sexe' => ['nullable', Rule::in(['femme', 'homme'])],
            'adresse' => ['nullable', 'string', 'max:255'],
            'groupe_sanguin' => ['nullable', 'string', 'max:5'],
        ]);

        $user = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'],
                'role' => 'patient',
                'password' => Hash::make($data['password']),
            ]);

            PatientProfile::create([
                'user_id' => $user->id,
                'date_naissance' => $data['date_naissance'] ?? null,
                'sexe' => $data['sexe'] ?? null,
                'adresse' => $data['adresse'] ?? null,
                'groupe_sanguin' => $data['groupe_sanguin'] ?? null,
            ]);

            MedicalRecord::create([
                'patient_id' => $user->id,
                'antecedents' => 'Aucun antécédent renseigné.',
                'allergies' => 'Non renseigné',
                'traitements_en_cours' => 'Aucun traitement renseigné.',
            ]);

            return $user;
        });

        return response()->json([
            'message' => 'Compte patient créé avec succès.',
            'token' => $user->createToken('plateforme-medicale')->plainTextToken,
            'utilisateur' => $user->load(['profilPatient']),
        ], 201);
    }

    public function me(Request $request)
    {
        return response()->json([
            'utilisateur' => $request->user()->load(['profilMedecin.specialite', 'profilPatient']),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $rules = [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'telephone' => ['nullable', 'string', 'max:30'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
        ];

        if ($user->role === 'patient') {
            $rules += [
                'date_naissance' => ['nullable', 'date', 'before:today'],
                'sexe' => ['nullable', Rule::in(['femme', 'homme'])],
                'adresse' => ['nullable', 'string', 'max:255'],
                'groupe_sanguin' => ['nullable', 'string', 'max:5'],
            ];
        }

        if ($user->role === 'medecin') {
            $rules += [
                'adresse_cabinet' => ['nullable', 'string', 'max:255'],
                'duree_consultation' => ['nullable', 'integer', 'min:15', 'max:120'],
                'tarif_consultation' => ['nullable', 'numeric', 'min:0'],
            ];
        }

        $data = $request->validate($rules);

        DB::transaction(function () use ($data, $user) {
            $user->update([
                'name' => $data['name'],
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'password' => ! empty($data['password']) ? Hash::make($data['password']) : $user->password,
            ]);

            if ($user->role === 'patient') {
                $user->profilPatient()->updateOrCreate(
                    ['user_id' => $user->id],
                    [
                        'date_naissance' => $data['date_naissance'] ?? null,
                        'sexe' => $data['sexe'] ?? null,
                        'adresse' => $data['adresse'] ?? null,
                        'groupe_sanguin' => $data['groupe_sanguin'] ?? null,
                    ]
                );
            }

            if ($user->role === 'medecin' && $user->profilMedecin) {
                $user->profilMedecin->update([
                    'adresse_cabinet' => $data['adresse_cabinet'] ?? $user->profilMedecin->adresse_cabinet,
                    'duree_consultation' => $data['duree_consultation'] ?? $user->profilMedecin->duree_consultation,
                    'tarif_consultation' => $data['tarif_consultation'] ?? $user->profilMedecin->tarif_consultation,
                ]);
            }
        });

        return response()->json([
            'message' => 'Profil modifié avec succès.',
            'utilisateur' => $user->fresh()->load(['profilMedecin.specialite', 'profilPatient']),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }
}
