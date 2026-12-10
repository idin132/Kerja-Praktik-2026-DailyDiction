<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class MediaController extends Controller
{
    /**
     * Proxy gambar Google Drive agar bisa ditampilkan sebagai gambar artikel.
     */
    public function proxyImage(Request $request)
    {
        $url = (string) $request->query('url');

        // Validasi hanya URL Drive
        if (!str_contains($url, 'drive.google.com') && !str_contains($url, 'googleusercontent.com')) {
            abort(403);
        }

        $response = Http::withHeaders([
            'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        ])->get($url);

        return response($response->body(), 200)
            ->header('Content-Type', $response->header('Content-Type') ?? 'image/jpeg')
            ->header('Cache-Control', 'public, max-age=86400');
    }
}
