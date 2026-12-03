<?php

namespace App\Services;

use App\Models\Craft;
use App\Models\Provider;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection as SupportCollection;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class ProviderService
{
    /** @return Collection<int, Provider> */
    public static function getAllProviders(): Collection
    {
        return Provider::all();
    }

    /**
     * Providers accepting orders for a craft. With coordinates, only those within
     * the radius are returned, nearest first.
     *
     * @return SupportCollection<int, array{id: int, name: ?string, craft: string, available: bool, accepting_orders: bool}>
     */
    public static function getProvidersByCraft(int|string $craftId, ?float $latitude = null, ?float $longitude = null, float $radiusKm = 3.0): SupportCollection
    {
        $craft = Craft::findOrFail($craftId);

        $query = Provider::query()
            ->select('providers.*')
            ->with('user:id,name')
            ->where('providers.accepting_orders', true)
            ->whereHas('crafts', fn ($query) => $query->whereKey($craft->id));

        if ($latitude !== null && $longitude !== null) {
            $distance = '2 * 6371.0088 * ASIN(SQRT(
                POWER(SIN(RADIANS(provider_locations.latitude - ?) / 2), 2)
                + COS(RADIANS(?)) * COS(RADIANS(provider_locations.latitude))
                * POWER(SIN(RADIANS(provider_locations.longitude - ?) / 2), 2)
            ))';
            $bindings = [$latitude, $latitude, $longitude];

            $query->join('provider_locations', 'provider_locations.provider_id', '=', 'providers.id')
                ->whereRaw("$distance <= ".sprintf('%F', $radiusKm), $bindings)
                ->orderByRaw($distance, $bindings);
        } else {
            $query->orderBy('providers.id');
        }

        return $query->get()->map(fn (Provider $provider): array => [
            'id' => $provider->id,
            'name' => $provider->user?->name,
            'craft' => $craft->name,
            'available' => $provider->available,
            'accepting_orders' => $provider->accepting_orders,
        ]);
    }

    public static function getProviderById(int|string $id): ?Provider
    {
        return Provider::find($id);
    }

    public static function getProviderProfileResponse(int|string $id): JsonResponse
    {
        $provider = Provider::with([
            'user:id,name',
            'crafts:id,name,description',
            'reviews' => fn ($query) => $query->latest()->with('client:id,name'),
        ])->findOrFail($id);

        return response()->json([
            'id' => $provider->id,
            'name' => $provider->user?->name,
            'description' => $provider->description,
            'photo_url' => $provider->photo_url,
            'verified' => $provider->verified,
            'km_radius' => $provider->km_radius,
            'availability' => [
                'available' => $provider->available,
                'accepting_orders' => $provider->accepting_orders,
            ],
            'rating' => [
                'average' => $provider->avg_rating,
                'reviews_count' => $provider->reviews_count,
            ],
            'crafts' => $provider->crafts->map(fn ($craft): array => [
                'id' => $craft->id,
                'name' => $craft->name,
                'description' => $craft->description,
                'price_from' => $craft->pivot->price_from,
                'experience' => $craft->pivot->experience,
            ])->values(),
            'reviews' => $provider->reviews->map(fn ($review): array => [
                'id' => $review->id,
                'stars' => $review->stars,
                'comment' => $review->comment,
                'client' => $review->client?->name,
                'created_at' => $review->created_at,
            ])->values(),
        ]);
    }

    public static function setOrderAvailability(int|string $userId, bool $acceptingOrders): Provider
    {
        $provider = Provider::where('user_id', $userId)->firstOrFail();

        if (! $provider->update(['accepting_orders' => $acceptingOrders])) {
            throw new RuntimeException('The provider availability could not be updated.');
        }

        return $provider;
    }

    /** @param array<string, mixed> $data */
    public static function createProvider(array $data): Provider
    {
        self::rejectSystemManagedFields($data);

        if (isset($data['user_id']) && Provider::where('user_id', $data['user_id'])->exists()) {
            throw ValidationException::withMessages([
                'user_id' => 'The user already has a provider profile.',
            ]);
        }

        $provider = Provider::create($data);

        if (! $provider->exists) {
            throw new RuntimeException('The provider could not be created.');
        }

        return $provider;
    }

    /** @param array<string, mixed> $data */
    public static function updateProvider(int|string $id, array $data): ?Provider
    {
        $provider = Provider::find($id);

        if ($provider) {
            self::rejectSystemManagedFields($data);

            if (isset($data['user_id']) && Provider::where('user_id', $data['user_id'])->where('id', '!=', $provider->id)->exists()) {
                throw ValidationException::withMessages([
                    'user_id' => 'The user already has a provider profile.',
                ]);
            }

            if (! $provider->update($data)) {
                throw new RuntimeException('The provider could not be updated.');
            }
        }

        return $provider;
    }

    public static function deleteProvider(int|string $id): ?Provider
    {
        $provider = Provider::find($id);

        if ($provider && ! $provider->delete()) {
            throw new RuntimeException('The provider could not be deleted.');
        }

        return $provider;
    }

    /** @param array<string, mixed> $data */
    private static function rejectSystemManagedFields(array $data): void
    {
        foreach (['verified', 'avg_rating', 'reviews_count'] as $field) {
            if (array_key_exists($field, $data)) {
                throw ValidationException::withMessages([
                    $field => 'This field is managed by the system.',
                ]);
            }
        }
    }
}
