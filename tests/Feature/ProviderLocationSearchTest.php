<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\ProviderLocationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ProviderLocationSearchTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_search_requires_authentication(): void
    {
        $this->postJson('/providers/nearby', ['latitude' => 0, 'longitude' => 0])->assertUnauthorized();
    }

    public function test_finds_only_available_providers_within_three_kilometers(): void
    {
        $nearby = $this->provider(0.0269796, 0, true);
        $this->provider(0.0269797, 0, true);
        $this->provider(0.02, 0.02, true);
        $this->provider(0, 0, false);
        $notAcceptingOrders = $this->provider(0, 0, true);
        DB::table('providers')->where('id', $notAcceptingOrders['id'])->update(['accepting_orders' => false]);
        $withoutLocation = User::factory()->create();
        DB::table('providers')->insert(['user_id' => $withoutLocation->id, 'available' => true]);
        $this->actingAs(User::factory()->create());

        $response = $this->postJson('/providers/nearby', ['latitude' => '0', 'longitude' => '0'])
            ->assertOk()->assertHeader('Cache-Control', 'no-store, private')->assertJsonCount(1)
            ->assertJsonPath('0.id', $nearby['id'])
            ->assertJsonPath('0.name', $nearby['name'])
            ->assertJsonMissingPath('0.ine_url')
            ->assertJsonMissingPath('0.no_crime_url')
            ->assertJsonMissingPath('0.email')
            ->assertJsonMissingPath('0.phone');

        $this->assertEqualsWithDelta(0.0269796, (float) $response->json('0.latitude'), 0.00000001);
        $this->assertEquals(0, (float) $response->json('0.longitude'));
        $response->assertJsonStructure([['description', 'photo_url', 'verified', 'avg_rating', 'reviews_count', 'location_updated_at']]);
    }

    public function test_returns_an_empty_list_when_there_are_no_matches(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/providers/nearby', ['latitude' => 19.4, 'longitude' => -99.1])
            ->assertOk()->assertExactJson([]);
    }

    public function test_search_works_with_a_database_table_prefix(): void
    {
        $nearby = $this->provider(0, 0, true);
        $connection = DB::connection();
        $originalPrefix = $connection->getTablePrefix();

        foreach (['users', 'providers', 'provider_locations'] as $table) {
            $connection->statement("CREATE TEMPORARY TABLE test_{$table} AS SELECT * FROM {$table}");
        }

        try {
            $connection->setTablePrefix('test_');
            $results = ProviderLocationService::findNearby(0, 0);
            $this->assertCount(1, $results);
            $this->assertSame($nearby['id'], $results->first()->id);
        } finally {
            $connection->setTablePrefix($originalPrefix);
            foreach (['users', 'providers', 'provider_locations'] as $table) {
                $connection->statement("DROP TABLE test_{$table}");
            }
        }
    }

    #[TestWith([0, 179.99, 0, -179.99])]
    #[TestWith([89.99, 0, 89.99, 180])]
    public function test_search_handles_the_antimeridian_and_poles(
        float $clientLatitude,
        float $clientLongitude,
        float $providerLatitude,
        float $providerLongitude,
    ): void {
        $nearby = $this->provider($providerLatitude, $providerLongitude, true);

        $this->actingAs(User::factory()->create())
            ->postJson('/providers/nearby', ['latitude' => $clientLatitude, 'longitude' => $clientLongitude])
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $nearby['id']);
    }

    public function test_coordinates_are_required(): void
    {
        $this->actingAs(User::factory()->create())->postJson('/providers/nearby')
            ->assertUnprocessable()->assertJsonValidationErrors(['latitude', 'longitude']);
    }

    #[TestWith([91, 0, 'latitude'])]
    #[TestWith([-91, 0, 'latitude'])]
    #[TestWith([0, 181, 'longitude'])]
    #[TestWith([0, -181, 'longitude'])]
    #[TestWith(['0) OR 1=1 --', 0, 'latitude'])]
    public function test_invalid_coordinates_are_rejected(mixed $latitude, mixed $longitude, string $field): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/providers/nearby', ['latitude' => $latitude, 'longitude' => $longitude])
            ->assertUnprocessable()->assertJsonValidationErrors([$field]);
    }

    /** @return array{id: int, name: string} */
    private function provider(float $latitude, float $longitude, bool $available): array
    {
        $user = User::factory()->create();
        $id = DB::table('providers')->insertGetId([
            'user_id' => $user->id,
            'available' => $available,
            'accepting_orders' => true,
            'ine_url' => 'https://example.test/identity',
            'no_crime_url' => 'https://example.test/certificate',
        ]);
        DB::table('provider_locations')->insert([
            'provider_id' => $id,
            'latitude' => $latitude,
            'longitude' => $longitude,
        ]);

        return ['id' => $id, 'name' => $user->name];
    }
}
