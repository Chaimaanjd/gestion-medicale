<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PatientProfile extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'date_naissance', 'sexe', 'adresse', 'groupe_sanguin'];

    protected $casts = ['date_naissance' => 'date'];

    public function utilisateur()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
