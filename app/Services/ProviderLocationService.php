<?php

namespace App\Services;

use App\Models\Provider;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use stdClass;

class ProviderLocationService
{
    private const EARTH_RADIUS_KM = 6371.0088;

    private const SEARCH_RADIUS_KM = 3.0;

    /** @return Collection<int, stdClass> */
    public static function findNearby(float $latitude, float $longitude): Collection
    {
        $latitudeDelta = rad2deg(self::SEARCH_RADIUS_KM / self::EARTH_RADIUS_KM);

        return DB::table('provider_locations as locations')
            ->join('providers', 'providers.id', '=', 'locations.provider_id')
            ->join('users', 'users.id', '=', 'providers.user_id')
            ->where('providers.available', true)
            ->where('providers.accepting_orders', true)
            ->whereBetween('locations.latitude', [$latitude - $latitudeDelta, $latitude + $latitudeDelta])
            ->whereRaw(
                'POWER(SIN(RADIANS(latitude - ?) / 2), 2)
                + COS(RADIANS(?)) * COS(RADIANS(latitude))
                * POWER(SIN(RADIANS(longitude - ?) / 2), 2)
                <= POWER(SIN(? / ? / 2), 2)',
                [$latitude, $latitude, $longitude, self::SEARCH_RADIUS_KM, self::EARTH_RADIUS_KM],
            )
            ->orderBy('providers.id')
            ->get([
                'providers.id',
                'users.name',
                'providers.description',
                'providers.photo_url',
                'providers.verified',
                'providers.avg_rating',
                'providers.reviews_count',
                'locations.latitude',
                'locations.longitude',
                'locations.updated_at as location_updated_at',
            ]);
    }

    public static function shareLocation(int|string $userId, float $latitude, float $longitude): void
    {
        DB::transaction(function () use ($userId, $latitude, $longitude): void {
            $provider = Provider::where('user_id', $userId)->lockForUpdate()->firstOrFail();

            DB::table('provider_locations')->updateOrInsert(
                ['provider_id' => $provider->id],
                ['latitude' => $latitude, 'longitude' => $longitude, 'updated_at' => now()],
            );

            if (! $provider->update(['available' => true])) {
                throw new RuntimeException('The provider map visibility could not be updated.');
            }
        });
    }

    public static function stopSharingLocation(int|string $userId): void
    {
        DB::transaction(function () use ($userId): void {
            $provider = Provider::where('user_id', $userId)->lockForUpdate()->firstOrFail();
            DB::table('provider_locations')->where('provider_id', $provider->id)->delete();

            if (! $provider->update(['available' => false])) {
                throw new RuntimeException('The provider map visibility could not be updated.');
            }
        });
    }
}
