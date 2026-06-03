<?php

namespace Database\Seeders;

use App\Models\Appointment;
use App\Models\Availability;
use App\Models\DoctorProfile;
use App\Models\MedicalRecord;
use App\Models\PatientProfile;
use App\Models\Specialty;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $specialites = collect([
            ['nom' => 'Cardiologie', 'description' => 'Suivi des maladies du coeur et de la circulation.'],
            ['nom' => 'Dermatologie', 'description' => 'Diagnostic et traitement des maladies de la peau.'],
            ['nom' => 'Pédiatrie', 'description' => 'Suivi médical des enfants et adolescents.'],
            ['nom' => 'Médecine générale', 'description' => 'Consultations courantes et orientation médicale.'],
        ])->map(fn ($specialite) => Specialty::create($specialite));

        User::create([
            'name' => 'Administrateur Principal',
            'email' => 'admin@clinique.test',
            'telephone' => '0600000000',
            'role' => 'administrateur',
            'password' => Hash::make('password'),
        ]);

        $medecins = collect([
            ['name' => 'Dr. Nadia El Amrani', 'email' => 'nadia@clinique.test', 'telephone' => '0611223344', 'specialty_id' => $specialites[0]->id, 'numero_ordre' => 'MED-1001', 'adresse_cabinet' => '12 Avenue Mohammed V, Casablanca', 'tarif_consultation' => 350],
            ['name' => 'Dr. Youssef Benali', 'email' => 'youssef@clinique.test', 'telephone' => '0655667788', 'specialty_id' => $specialites[1]->id, 'numero_ordre' => 'MED-1002', 'adresse_cabinet' => '8 Rue Al Massira, Rabat', 'tarif_consultation' => 300],
            ['name' => 'Dr. Salma Idrissi', 'email' => 'salma@clinique.test', 'telephone' => '0677889900', 'specialty_id' => $specialites[3]->id, 'numero_ordre' => 'MED-1003', 'adresse_cabinet' => '5 Boulevard Zerktouni, Marrakech', 'tarif_consultation' => 250],
        ])->map(function ($donnees) {
            $medecin = User::create([
                'name' => $donnees['name'],
                'email' => $donnees['email'],
                'telephone' => $donnees['telephone'],
                'role' => 'medecin',
                'password' => Hash::make('password'),
            ]);

            DoctorProfile::create([
                'user_id' => $medecin->id,
                'specialty_id' => $donnees['specialty_id'],
                'numero_ordre' => $donnees['numero_ordre'],
                'adresse_cabinet' => $donnees['adresse_cabinet'],
                'tarif_consultation' => $donnees['tarif_consultation'],
            ]);

            foreach ([1, 2, 3, 4, 5] as $jour) {
                Availability::create([
                    'doctor_id' => $medecin->id,
                    'jour_semaine' => $jour,
                    'heure_debut' => '09:00',
                    'heure_fin' => '17:00',
                ]);
            }

            return $medecin;
        });

        $patients = collect([
            ['name' => 'Meryem Alaoui', 'email' => 'meryem@example.test', 'telephone' => '0601020304', 'date_naissance' => '1996-04-18', 'sexe' => 'femme', 'groupe_sanguin' => 'O+'],
            ['name' => 'Karim Bennis', 'email' => 'karim@example.test', 'telephone' => '0605060708', 'date_naissance' => '1988-10-02', 'sexe' => 'homme', 'groupe_sanguin' => 'A+'],
            ['name' => 'Imane Fassi', 'email' => 'imane@example.test', 'telephone' => '0610101214', 'date_naissance' => '2001-01-25', 'sexe' => 'femme', 'groupe_sanguin' => 'B+'],
        ])->map(function ($donnees) {
            $patient = User::create([
                'name' => $donnees['name'],
                'email' => $donnees['email'],
                'telephone' => $donnees['telephone'],
                'role' => 'patient',
                'password' => Hash::make('password'),
            ]);

            PatientProfile::create([
                'user_id' => $patient->id,
                'date_naissance' => $donnees['date_naissance'],
                'sexe' => $donnees['sexe'],
                'adresse' => 'Casablanca',
                'groupe_sanguin' => $donnees['groupe_sanguin'],
            ]);

            MedicalRecord::create([
                'patient_id' => $patient->id,
                'antecedents' => 'Aucun antécédent majeur déclaré.',
                'allergies' => 'Non renseigné',
                'traitements_en_cours' => 'Aucun traitement en cours.',
            ]);

            return $patient;
        });

        Appointment::create([
            'patient_id' => $patients[0]->id,
            'doctor_id' => $medecins[0]->id,
            'date_heure' => now()->addDays(1)->setTime(10, 0),
            'statut' => 'confirme',
            'motif' => 'Contrôle cardiaque',
        ]);

        Appointment::create([
            'patient_id' => $patients[1]->id,
            'doctor_id' => $medecins[2]->id,
            'date_heure' => now()->addDays(2)->setTime(14, 30),
            'statut' => 'en_attente',
            'motif' => 'Consultation générale',
        ]);
    }
}
