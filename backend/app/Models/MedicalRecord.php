<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MedicalRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'patient_id',
        'antecedents',
        'allergies',
        'traitements_en_cours',
        'notes_confidentielles',
    ];

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function consultations()
    {
        return $this->hasMany(Consultation::class);
    }
}
