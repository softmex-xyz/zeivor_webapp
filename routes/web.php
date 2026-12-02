<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Home', [
        'mensaje' => 'Configuración funcionando correctamente.',
    ]);
})->name('home');

Route::get('/experto', function () {
    return Inertia::render('Registro');
})->name('registro');

Route::get('/experto/planes', function () {
    return Inertia::render('Planes');
})->name('planes');

Route::get('/seguridad', function () {
    return Inertia::render('Seguridad');
})->name('seguridad');

Route::get("/usuarios", function (){
    return Inertia::render("Usuarios");
})->name("usuarios");

Route::get("/experto/pago-exitoso", function () {
    return Inertia::render("PagoExitoso");
})->name("pago-exitoso");

Route::get("/experto/terminar-perfil", function () {
    return Inertia::render("TerminarPerfil");
})->name("terminar-perfil");

Route::get("/experto/bienvenido", function () {
    return Inertia::render("Bienvenido");
})->name("bienvenido");