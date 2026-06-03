@echo off
title Installation MediGestion
cd /d "%~dp0"

echo Installation des dependances Laravel...
cd backend
composer install

echo.
echo Installation de pnpm si necessaire...
npm install -g pnpm

echo.
echo Installation des dependances React...
cd ..\frontend
pnpm install

echo.
echo Installation terminee.
pause
