<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Advertisement;

class AdvertisementController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Advertisement::latest()->get(),
        ]);
    }
}
