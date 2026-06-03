<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Availability;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AppointmentController extends Controller
{
    public function index()
    {
        $query = Appointment::with(['patient:id,name,email,telephone', 'medecin:id,name,email,telephone']);
        $user = request()->user();

        if ($user->role === 'patient') {
            $query->where('patient_id', $user->id);
        }

        if ($user->role === 'medecin') {
            $query->where('doctor_id', $user->id);
        }

        return $query->orderByDesc('date_heure')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'patient_id' => [$request->user()->role === 'patient' ? 'nullable' : 'required', Rule::exists('users', 'id')->where('role', 'patient')],
            'doctor_id' => ['required', Rule::exists('users', 'id')->where('role', 'medecin')],
            'date_heure' => ['required', 'date', 'after:now'],
            'motif' => ['required', 'string', 'max:255'],
            'commentaire' => ['nullable', 'string'],
        ]);

        if ($request->user()->role === 'medecin') {
            return response()->json(['message' => 'Un médecin ne peut pas réserver un rendez-vous depuis cet espace.'], 403);
        }

        if ($request->user()->role === 'patient') {
            $data['patient_id'] = $request->user()->id;
        }

        $date = Carbon::parse($data['date_heure']);
        $heure = $date->format('H:i:s');
        $jour = $date->dayOfWeekIso;

        $disponible = Availability::where('doctor_id', $data['doctor_id'])
            ->where('jour_semaine', $jour)
            ->where('actif', true)
            ->where('heure_debut', '<=', $heure)
            ->where('heure_fin', '>', $heure)
            ->exists();

        if (! $disponible) {
            return response()->json([
                'message' => 'Le créneau demandé ne correspond pas aux disponibilités du médecin.',
            ], 422);
        }

        $dejaReserve = Appointment::where('doctor_id', $data['doctor_id'])
            ->where('date_heure', $date)
            ->whereIn('statut', ['en_attente', 'confirme'])
            ->exists();

        if ($dejaReserve) {
            return response()->json([
                'message' => 'Ce créneau est déjà réservé.',
            ], 422);
        }

        $rendezVous = Appointment::create([
            ...$data,
            'date_heure' => $date,
            'statut' => 'en_attente',
        ]);

        return response()->json([
            'message' => 'Rendez-vous créé avec succès.',
            'rendez_vous' => $rendezVous->load(['patient:id,name,email', 'medecin:id,name,email']),
        ], 201);
    }

    public function updateStatus(Request $request, Appointment $appointment)
    {
        if ($request->user()->role === 'medecin' && $appointment->doctor_id !== $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez modifier que vos propres rendez-vous.'], 403);
        }

        $data = $request->validate([
            'statut' => ['required', Rule::in(['en_attente', 'confirme', 'annule', 'termine'])],
        ]);

        $appointment->update($data);

        return response()->json([
            'message' => 'Statut du rendez-vous mis à jour.',
            'rendez_vous' => $appointment->fresh(['patient:id,name,email', 'medecin:id,name,email']),
        ]);
    }

    public function destroy(Appointment $appointment)
    {
        if ($appointment->consultation()->exists()) {
            return response()->json([
                'message' => 'Ce rendez-vous possède une consultation et ne peut pas être supprimé.',
            ], 422);
        }

        $appointment->delete();

        return response()->json(['message' => 'Rendez-vous supprimé avec succès.']);
    }
}
