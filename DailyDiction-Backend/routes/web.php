<?php

use App\Http\Controllers\CkeditorUploadController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome');

// ROUTE UPLOAD UNTUK CKEDITOR (MENGEMBALIKAN RESIDENSI KURSOR LOKAL)
Route::post('/ckeditor-upload', [CkeditorUploadController::class, 'upload'])->name('ckeditor.upload');
