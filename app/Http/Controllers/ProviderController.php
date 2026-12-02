<?php

namespace App\Http\Controllers;

use App\Models\Provider;
use App\Services\ProviderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProviderController extends Controller
{
    public function updateOrderAvailability(Request $request): JsonResponse
    {
        $request->validate([
            'accepting_orders' => ['required', 'boolean'],
        ]);

        $provider = ProviderService::setOrderAvailability(
            $request->user()->getKey(),
            $request->boolean('accepting_orders'),
        );

        return response()->json(['accepting_orders' => $provider->accepting_orders]);
    }

    public function byCraft(Request $request, int|string $craftId): JsonResponse
    {
        $params = $request->validate([
            'latitude' => ['nullable', 'numeric', 'between:-90,90', 'required_with:longitude'],
            'longitude' => ['nullable', 'numeric', 'between:-180,180', 'required_with:latitude'],
            'radius_km' => ['nullable', 'numeric', 'gt:0', 'max:100'],
        ]);

        return response()->json(ProviderService::getProvidersByCraft(
            $craftId,
            isset($params['latitude']) ? (float) $params['latitude'] : null,
            isset($params['longitude']) ? (float) $params['longitude'] : null,
            (float) ($params['radius_km'] ?? 3),
        )->values());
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
    public function show(Request $request, int|string $id): JsonResponse
    {
        abort_unless(Provider::where('user_id', $request->user()?->getKey())->exists(), 403);

        return ProviderService::getProviderProfileResponse($id);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Provider $provider)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Provider $provider)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Provider $provider)
    {
        //
    }
}
