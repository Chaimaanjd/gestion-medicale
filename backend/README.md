# Backend Laravel

API Laravel/MySQL de la plateforme MediGestion.

## Lancement

```bash
composer install
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8000
```

Adresse API :

```text
http://127.0.0.1:8000/api
```

Le frontend React séparé doit tourner sur :

```text
http://127.0.0.1:3000
```

Comptes de démonstration :

```text
Administrateur : admin@clinique.test / password
Médecin        : nadia@clinique.test / password
Patient        : meryem@example.test / password
```
