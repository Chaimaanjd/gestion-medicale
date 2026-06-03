<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'specialty_id',
        'numero_ordre',
        'adresse_cabinet',
        'duree_consultation',
        'tarif_consultation',
    ];

    public function utilisateur()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function specialite()
    {
        return $this->belongsTo(Specialty::class, 'specialty_id');
    }
}
