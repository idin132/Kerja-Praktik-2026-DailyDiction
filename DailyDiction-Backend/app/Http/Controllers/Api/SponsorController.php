<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sponsor;

class SponsorController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Sponsor::latest()->get(),
        ]);
    }
}
