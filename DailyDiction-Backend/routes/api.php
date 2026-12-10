<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AdvertisementController;
use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\SponsorController;
use App\Http\Controllers\YoutubeController;

Route::get('/user', [AuthController::class, 'user'])->middleware('auth:sanctum');

// SEMUA ROUTE DI BAWAH INI PUNYA PREFIX /v1/
Route::prefix('v1')->group(function () {
    Route::get('/articles', [ArticleController::class, 'index']);
    Route::get('/articles/featured', [ArticleController::class, 'featured']);
    Route::get('/articles/trending', [ArticleController::class, 'trending']);
    Route::get('/sitemap', [ArticleController::class, 'sitemap']);
    Route::get('/articles/preview/{slug}', [ArticleController::class, 'preview'])->middleware('auth:sanctum');
    Route::post('/articles/{slug}/view', [ArticleController::class, 'trackView']);
    
    // Route Tunggal & Jamak Artikel
    Route::get('/articles/{slug}', [ArticleController::class, 'show']);
    Route::get('/article/{slug}', [ArticleController::class, 'show']);

    // Route Tunggal & Jamak Review
    Route::get('/reviews', [ArticleController::class, 'reviews']);
    Route::get('/reviews/{slug}', [ArticleController::class, 'showReview']);
    Route::get('/review/{slug}', [ArticleController::class, 'showReview']);

    Route::get('/categories', [ArticleController::class, 'categories']);
    
    Route::get('/reels', [ArticleController::class, 'reels']);

    Route::get('/youtube-videos', [YoutubeController::class, 'getVideos']);
    Route::get('/youtube-shorts', [YoutubeController::class, 'getShorts']);

    Route::get('/technologies', [ArticleController::class, 'technologies']);

    Route::get('/proxy-image', [MediaController::class, 'proxyImage']);

    // Like & Get Comments
    Route::post('/articles/{id}/toggle-like', [ArticleController::class, 'toggleLike']);
    Route::get('/articles/{id}/comments', [ArticleController::class, 'getComments']);

    // Post Komentar (Wajib Login)
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/articles/{id}/comments', [ArticleController::class, 'storeComment']);
        Route::delete('/comments/{id}', [ArticleController::class, 'destroyComment']);
    });

    // Auth Publik
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    // Auth Terproteksi
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

    // Sponsor
    Route::get('/sponsors', [SponsorController::class, 'index']);

    // Iklan
    Route::get('/advertisements', [AdvertisementController::class, 'index']);
});