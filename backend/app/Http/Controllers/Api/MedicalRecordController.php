<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
    public function index()
    {
        $query = MedicalRecord::with(['patient:id,name,email,telephone', 'consultations.rendezVous.medecin:id,name,email', 'consultations.ordonnances']);
        $user = request()->user();

        if ($user->role === 'patient') {
            $query->where('patient_id', $user->id);
        }

        if ($user->role === 'medecin') {
            $patientIds = \App\Models\Appointment::where('doctor_id', $user->id)->pluck('patient_id');
            $query->whereIn('patient_id', $patientIds);
        }

        return $query->latest()->get();
    }

    public function update(Request $request, MedicalRecord $medicalRecord)
    {
        if (! $this->canAccess($request, $medicalRecord) || $request->user()->role === 'patient') {
            return response()->json(['message' => 'Vous ne pouvez modifier que les dossiers autorisés.'], 403);
        }

        $data = $request->validate([
            'antecedents' => ['nullable', 'string'],
            'allergies' => ['nullable', 'string'],
            'traitements_en_cours' => ['nullable', 'string'],
            'notes_confidentielles' => ['nullable', 'string'],
        ]);

        $medicalRecord->update($data);

        return response()->json([
            'message' => 'Dossier médical mis à jour avec succès.',
            'dossier' => $medicalRecord->fresh('patient:id,name,email,telephone'),
        ]);
    }

    public function downloadPdf(Request $request, MedicalRecord $medicalRecord)
    {
        if (! $this->canAccess($request, $medicalRecord)) {
            return response()->json(['message' => 'Accès refusé à ce dossier médical.'], 403);
        }

        $medicalRecord->load(['patient.profilPatient', 'consultations.rendezVous.medecin:id,name,email', 'consultations.ordonnances']);

        $lines = [
            'DOSSIER MEDICAL',
            'Patient : '.$medicalRecord->patient->name,
            'Email : '.$medicalRecord->patient->email,
            'Telephone : '.($medicalRecord->patient->telephone ?? 'Non renseigne'),
            'Groupe sanguin : '.($medicalRecord->patient->profilPatient?->groupe_sanguin ?? 'Non renseigne'),
            '',
            'Antecedents : '.($medicalRecord->antecedents ?? 'Non renseigne'),
            'Allergies : '.($medicalRecord->allergies ?? 'Non renseigne'),
            'Traitements en cours : '.($medicalRecord->traitements_en_cours ?? 'Non renseigne'),
            '',
            'CONSULTATIONS',
        ];

        foreach ($medicalRecord->consultations as $consultation) {
            $lines[] = '- Diagnostic : '.$consultation->diagnostic;
            $lines[] = '  Medecin : '.($consultation->rendezVous?->medecin?->name ?? 'Non renseigne');
            $lines[] = '  Compte rendu : '.($consultation->compte_rendu ?? 'Non renseigne');
            $lines[] = '  Recommandations : '.($consultation->recommandations ?? 'Non renseigne');

            foreach ($consultation->ordonnances as $ordonnance) {
                $lines[] = '  Ordonnance : '.$ordonnance->medicament.' - '.$ordonnance->dosage.' - '.$ordonnance->frequence.' - '.$ordonnance->duree;
            }

            $lines[] = '';
        }

        $filename = 'dossier-medical-'.$medicalRecord->patient_id.'.pdf';

        return response($this->makeSimplePdf($lines), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="'.$filename.'"',
        ]);
    }

    private function canAccess(Request $request, MedicalRecord $medicalRecord): bool
    {
        $user = $request->user();

        if ($user->role === 'administrateur') {
            return true;
        }

        if ($user->role === 'patient') {
            return $medicalRecord->patient_id === $user->id;
        }

        return \App\Models\Appointment::where('doctor_id', $user->id)
            ->where('patient_id', $medicalRecord->patient_id)
            ->exists();
    }

    private function makeSimplePdf(array $lines): string
    {
        $content = "BT\n/F1 12 Tf\n50 790 Td\n14 TL\n";

        foreach ($lines as $line) {
            $content .= '('.$this->escapePdfText(substr($line, 0, 105)).") Tj\nT*\n";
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

    private function escapePdfText(string $text): string
    {
        $text = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $text) ?: $text;

        return str_replace(['\\', '(', ')'], ['\\\\', '\(', '\)'], $text);
    }
}
