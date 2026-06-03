<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Availability extends Model
{
    use HasFactory;

    protected $fillable = ['doctor_id', 'jour_semaine', 'heure_debut', 'heure_fin', 'actif'];

    protected $casts = ['actif' => 'boolean'];

    public function medecin()
    {
        return $this->belongsTo(User::class, 'doctor_id');
    }
}
