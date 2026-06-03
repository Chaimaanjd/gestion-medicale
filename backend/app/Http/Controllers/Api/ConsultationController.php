<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\Consultation;
use App\Models\MedicalRecord;
use App\Models\Prescription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConsultationController extends Controller
{
    public function index()
    {
        $query = Consultation::with(['rendezVous.patient:id,name,email', 'rendezVous.medecin:id,name,email', 'ordonnances']);
        $user = request()->user();

        if ($user->role === 'patient') {
            $query->whereHas('rendezVous', fn ($q) => $q->where('patient_id', $user->id));
        }

        if ($user->role === 'medecin') {
            $query->whereHas('rendezVous', fn ($q) => $q->where('doctor_id', $user->id));
        }

        return $query->latest()->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'appointment_id' => ['required', 'exists:appointments,id', 'unique:consultations,appointment_id'],
            'diagnostic' => ['required', 'string'],
            'compte_rendu' => ['nullable', 'string'],
            'recommandations' => ['nullable', 'string'],
            'ordonnances' => ['array'],
            'ordonnances.*.medicament' => ['required_with:ordonnances', 'string', 'max:255'],
            'ordonnances.*.dosage' => ['required_with:ordonnances', 'string', 'max:255'],
            'ordonnances.*.frequence' => ['required_with:ordonnances', 'string', 'max:255'],
            'ordonnances.*.duree' => ['required_with:ordonnances', 'string', 'max:255'],
            'ordonnances.*.instructions' => ['nullable', 'string'],
        ]);

        $rendezVous = Appointment::findOrFail($data['appointment_id']);

        if ($request->user()->role === 'medecin' && $rendezVous->doctor_id !== $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez créer une consultation que pour vos rendez-vous.'], 403);
        }

        $consultation = DB::transaction(function () use ($data, $rendezVous) {
            $dossier = MedicalRecord::firstOrCreate(['patient_id' => $rendezVous->patient_id]);

            $consultation = Consultation::create([
                'appointment_id' => $rendezVous->id,
                'medical_record_id' => $dossier->id,
                'diagnostic' => $data['diagnostic'],
                'compte_rendu' => $data['compte_rendu'] ?? null,
                'recommandations' => $data['recommandations'] ?? null,
            ]);

            foreach ($data['ordonnances'] ?? [] as $ordonnance) {
                Prescription::create([
                    'consultation_id' => $consultation->id,
                    'medicament' => $ordonnance['medicament'],
                    'dosage' => $ordonnance['dosage'],
                    'frequence' => $ordonnance['frequence'],
                    'duree' => $ordonnance['duree'],
                    'instructions' => $ordonnance['instructions'] ?? null,
                ]);
            }

            $rendezVous->update(['statut' => 'termine']);

            return $consultation;
        });

        return response()->json([
            'message' => 'Consultation enregistrée avec succès.',
            'consultation' => $consultation->load(['rendezVous.patient:id,name,email', 'rendezVous.medecin:id,name,email', 'ordonnances']),
        ], 201);
    }

    public function update(Request $request, Consultation $consultation)
    {
        if (! $this->canManage($request, $consultation)) {
            return response()->json(['message' => 'Vous ne pouvez modifier que vos consultations.'], 403);
        }

        $data = $request->validate([
            'diagnostic' => ['required', 'string'],
            'compte_rendu' => ['nullable', 'string'],
            'recommandations' => ['nullable', 'string'],
        ]);

        $consultation->update($data);

        return response()->json([
            'message' => 'Diagnostic modifié avec succès.',
            'consultation' => $consultation->fresh(['rendezVous.patient:id,name,email', 'rendezVous.medecin:id,name,email', 'ordonnances']),
        ]);
    }

    public function addPrescription(Request $request, Consultation $consultation)
    {
        if (! $this->canManage($request, $consultation)) {
            return response()->json(['message' => 'Vous ne pouvez ajouter une ordonnance que pour vos consultations.'], 403);
        }

        $data = $request->validate([
            'medicament' => ['required', 'string', 'max:255'],
            'dosage' => ['required', 'string', 'max:255'],
            'frequence' => ['required', 'string', 'max:255'],
            'duree' => ['required', 'string', 'max:255'],
            'instructions' => ['nullable', 'string'],
        ]);

        $ordonnance = Prescription::create([
            ...$data,
            'consultation_id' => $consultation->id,
        ]);

        return response()->json([
            'message' => 'Ordonnance ajoutée avec succès.',
            'ordonnance' => $ordonnance,
        ], 201);
    }

    public function downloadPrescription(Request $request, Prescription $prescription)
    {
        $prescription->load(['consultation.rendezVous.patient', 'consultation.rendezVous.medecin']);

        if (! $this->canViewPrescription($request, $prescription)) {
            return response()->json(['message' => 'Accès refusé à cette ordonnance.'], 403);
        }

        $rendezVous = $prescription->consultation->rendezVous;
        $lines = [
            'ORDONNANCE MEDICALE',
            'Patient : '.$rendezVous->patient->name,
            'Medecin : '.$rendezVous->medecin->name,
            'Date : '.now()->format('d/m/Y'),
            '',
            'Medicament : '.$prescription->medicament,
            'Dosage : '.$prescription->dosage,
            'Frequence : '.$prescription->frequence,
            'Duree : '.$prescription->duree,
            'Instructions : '.($prescription->instructions ?? 'Aucune instruction particuliere'),
            '',
            'Diagnostic associe : '.$prescription->consultation->diagnostic,
        ];

        return response($this->makePrescriptionPdf($lines), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="ordonnance-'.$prescription->id.'.pdf"',
        ]);
    }

    private function canManage(Request $request, Consultation $consultation): bool
    {
        if ($request->user()->role === 'administrateur') {
            return true;
        }

        return $request->user()->role === 'medecin'
            && $consultation->rendezVous()->where('doctor_id', $request->user()->id)->exists();
    }

    private function canViewPrescription(Request $request, Prescription $prescription): bool
    {
        $user = $request->user();
        $rendezVous = $prescription->consultation->rendezVous;

        if ($user->role === 'administrateur') {
            return true;
        }

        if ($user->role === 'patient') {
            return $rendezVous->patient_id === $user->id;
        }

        return $user->role === 'medecin' && $rendezVous->doctor_id === $user->id;
    }

    private function makePrescriptionPdf(array $lines): string
    {
        $content = "BT\n/F1 12 Tf\n50 790 Td\n14 TL\n";

        foreach ($lines as $line) {
            $text = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', substr($line, 0, 105)) ?: $line;
            $text = str_replace(['\\', '(', ')'], ['\\\\', '\(', '\)'], $text);
            $content .= '('.$text.") Tj\nT*\n";
        }

        $content .= "ET";
        $objects = [
            "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            "5 0 obj\n<< /Length ".strlen($content)." >>\nstream\n".$content."\nendstream\nendobj\n",
        ];
        $pdf = "%PDF-1.4\n";
        $offsets = [0];

        foreach ($objects as $object) {
            $offsets[] = strlen($pdf);
            $pdf .= $object;
        }

        $xref = strlen($pdf);
        $pdf .= "xref\n0 ".(count($objects) + 1)."\n0000000000 65535 f \n";

        for ($i = 1; $i <= count($objects); $i++) {
            $pdf .= sprintf("%010d 00000 n \n", $offsets[$i]);
        }

        return $pdf."trailer\n<< /Size ".(count($objects) + 1)." /Root 1 0 R >>\nstartxref\n".$xref."\n%%EOF";
    }
}
