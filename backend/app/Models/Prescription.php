<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Prescription extends Model
{
    use HasFactory;

    protected $fillable = ['consultation_id', 'medicament', 'dosage', 'frequence', 'duree', 'instructions'];

    public function consultation()
    {
        return $this->belongsTo(Consultation::class);
    }
}
