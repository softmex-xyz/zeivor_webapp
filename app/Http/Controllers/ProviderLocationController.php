<?php

namespace App\Http\Controllers;

use App\Models\ProviderCraft;
use App\Services\ProviderLocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ProviderLocationController extends Controller
{
    public function nearby(Request $request): JsonResponse
    {
        $coordinates = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        return response()
            ->json(ProviderLocationService::findNearby(
                (float) $coordinates['latitude'],
                (float) $coordinates['longitude'],
            ))
            ->header('Cache-Control', 'private, no-store');
    }

    public function share(Request $request): Response
    {
        $coordinates = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
        ]);

        ProviderLocationService::shareLocation(
            $request->user()->getKey(),
            (float) $coordinates['latitude'],
            (float) $coordinates['longitude'],
        );

        return response()->noContent();
    }

    public function stopSharing(Request $request): Response
    {
        ProviderLocationService::stopSharingLocation($request->user()->getKey());

        return response()->noContent();
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(ProviderCraft $providerCraft)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(ProviderCraft $providerCraft)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, ProviderCraft $providerCraft)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(ProviderCraft $providerCraft)
    {
        //
    }
}
