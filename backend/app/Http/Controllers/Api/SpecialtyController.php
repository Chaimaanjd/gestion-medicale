<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Specialty;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SpecialtyController extends Controller
{
    public function index()
    {
        return Specialty::withCount('medecins')->orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:120', 'unique:specialties,nom'],
            'description' => ['nullable', 'string'],
        ]);

        return response()->json([
            'message' => 'Spécialité ajoutée avec succès.',
            'specialite' => Specialty::create($data),
        ], 201);
    }

    public function update(Request $request, Specialty $specialty)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:120', Rule::unique('specialties', 'nom')->ignore($specialty->id)],
            'description' => ['nullable', 'string'],
        ]);

        $specialty->update($data);

        return response()->json([
            'message' => 'Spécialité mise à jour avec succès.',
            'specialite' => $specialty->fresh(),
        ]);
    }

    public function destroy(Specialty $specialty)
    {
        if ($specialty->medecins()->exists()) {
            return response()->json([
                'message' => 'Cette spécialité est utilisée par des médecins et ne peut pas être supprimée.',
            ], 422);
        }

        $specialty->delete();

        return response()->json(['message' => 'Spécialité supprimée avec succès.']);
    }
}
