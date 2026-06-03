<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Consultation extends Model
{
    use HasFactory;

    protected $fillable = ['appointment_id', 'medical_record_id', 'diagnostic', 'compte_rendu', 'recommandations'];

    public function rendezVous()
    {
        return $this->belongsTo(Appointment::class, 'appointment_id');
    }

    public function dossierMedical()
    {
        return $this->belongsTo(MedicalRecord::class, 'medical_record_id');
    }

    public function ordonnances()
    {
        return $this->hasMany(Prescription::class);
    }
}
