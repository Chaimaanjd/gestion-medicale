# Installation sur un autre ordinateur

## Prérequis

Installer ces outils avant de lancer le projet :

- XAMPP avec MySQL actif
- PHP 8.1 ou plus
- Composer
- Node.js
- pnpm

Si pnpm n'est pas installé :

```bash
npm install -g pnpm
```

## Base de données

1. Ouvrir XAMPP.
2. Démarrer MySQL.
3. Ouvrir phpMyAdmin : http://127.0.0.1/phpmyadmin
4. Importer le fichier `database_plateforme_medicale.sql`.

La base utilisée par Laravel s'appelle :

```text
plateforme_medicale
```

## Installation des dépendances

Double-cliquer sur :

```text
installer-dependances.bat
```

Ou lancer manuellement :

```bash
cd backend
composer install

cd ../frontend
pnpm install
```

## Lancer le backend

Double-cliquer sur :

```text
demarrer-backend.bat
```

URL backend :

```text
http://127.0.0.1:8000
```

## Lancer le frontend

Double-cliquer sur :

```text
demarrer-frontend.bat
```

URL frontend :

```text
http://127.0.0.1:3000
```

## Comptes de test

```text
Administrateur : admin@clinique.test / password
Médecin        : nadia@clinique.test / password
Patient        : meryem@example.test / password
```

## Important

Ne pas changer les ports :

```text
Laravel : 8000
React   : 3000
```

Le frontend appelle l'API Laravel avec :

```text
http://127.0.0.1:8000/api
```
