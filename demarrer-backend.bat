@echo off
title MediGestion Backend Laravel
cd /d "%~dp0backend"
php artisan serve --host=127.0.0.1 --port=8000
pause
