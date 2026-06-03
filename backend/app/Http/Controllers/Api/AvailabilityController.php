<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Availability;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AvailabilityController extends Controller
{
    public function index()
    {
        $query = Availability::with('medecin:id,name,email');
        $user = request()->user();

        if ($user->role === 'medecin') {
            $query->where('doctor_id', $user->id);
        }

        return $query->orderBy('doctor_id')
            ->orderBy('jour_semaine')
            ->orderBy('heure_debut')
            ->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'doctor_id' => ['required', Rule::exists('users', 'id')->where('role', 'medecin')],
            'jour_semaine' => ['required', 'integer', 'between:1,7'],
            'heure_debut' => ['required', 'date_format:H:i'],
            'heure_fin' => ['required', 'date_format:H:i', 'after:heure_debut'],
            'actif' => ['boolean'],
        ]);

        if ($request->user()->role === 'medecin') {
            $data['doctor_id'] = $request->user()->id;
        }

        $disponibilite = Availability::create($data);

        return response()->json([
            'message' => 'Disponibilité ajoutée avec succès.',
            'disponibilite' => $disponibilite->load('medecin:id,name,email'),
        ], 201);
    }

    public function update(Request $request, Availability $availability)
    {
        $data = $request->validate([
            'doctor_id' => ['required', Rule::exists('users', 'id')->where('role', 'medecin')],
            'jour_semaine' => ['required', 'integer', 'between:1,7'],
            'heure_debut' => ['required', 'date_format:H:i'],
            'heure_fin' => ['required', 'date_format:H:i', 'after:heure_debut'],
            'actif' => ['boolean'],
        ]);

        if ($request->user()->role === 'medecin' && $availability->doctor_id !== $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez modifier que vos propres disponibilités.'], 403);
        }

        if ($request->user()->role === 'medecin') {
            $data['doctor_id'] = $request->user()->id;
        }

        $availability->update($data);

        return response()->json([
            'message' => 'Disponibilité mise à jour avec succès.',
            'disponibilite' => $availability->fresh('medecin:id,name,email'),
        ]);
    }

    public function destroy(Availability $availability)
    {
        if (request()->user()->role === 'medecin' && $availability->doctor_id !== request()->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez supprimer que vos propres disponibilités.'], 403);
        }

        $availability->delete();

        return response()->json(['message' => 'Disponibilité supprimée avec succès.']);
    }
}
