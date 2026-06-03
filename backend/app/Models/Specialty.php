<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Specialty extends Model
{
    use HasFactory;

    protected $fillable = ['nom', 'description'];

    public function medecins()
    {
        return $this->hasMany(DoctorProfile::class);
    }
}
