<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class UserServiceRequestTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_requires_authentication(): void
    {
        $this->postJson('/users/me/service-requests', [])->assertUnauthorized();
    }

    public function test_lists_providers_of_a_craft_within_the_radius_nearest_first(): void
    {
        $craftId = DB::table('crafts')->insertGetId(['name' => 'Plumbing', 'active' => true]);
        $mid = $this->provider($craftId, 0.02);
        $near = $this->provider($craftId, 0.01);
        $far = $this->provider($craftId, 0.05);
        $this->provider(null, 0.005);
        $this->actingAs(User::factory()->create());
        $url = "/providers/by-craft/{$craftId}?latitude=0&longitude=0";

        $this->getJson($url)->assertOk()->assertJsonCount(2)
            ->assertJsonPath('0.id', $near)
            ->assertJsonPath('1.id', $mid)
            ->assertJsonPath('0.craft', 'Plumbing')
            ->assertJsonPath('0.accepting_orders', true)
            ->assertJsonStructure([['id', 'name', 'craft', 'available', 'accepting_orders']])
            ->assertJsonMissingPath('0.description');

        $this->getJson("$url&radius_km=10")->assertOk()->assertJsonCount(3)
            ->assertJsonPath('2.id', $far);
    }

    public function test_lists_all_providers_of_a_craft_when_no_location_is_given(): void
    {
        $craftId = DB::table('crafts')->insertGetId(['name' => 'Plumbing', 'active' => true]);
        $withLocation = $this->provider($craftId, 0.5);
        $withoutLocation = $this->provider($craftId, 0);
        DB::table('provider_locations')->where('provider_id', $withoutLocation)->delete();

        $this->actingAs(User::factory()->create())
            ->getJson("/providers/by-craft/{$craftId}")
            ->assertOk()->assertJsonCount(2)
            ->assertJsonPath('0.id', $withLocation)
            ->assertJsonPath('1.id', $withoutLocation);
    }

    public function test_creates_a_request_for_the_chosen_provider_without_coordinates(): void
    {
        $craftId = DB::table('crafts')->insertGetId(['name' => 'Plumbing', 'active' => true]);
        $chosen = $this->provider($craftId, 0.02);
        $client = User::factory()->create();

        $this->actingAs($client)->postJson('/users/me/service-requests', [
            'craft_id' => $craftId,
            'provider_id' => $chosen,
            'description' => 'Leaking pipe',
            'address' => 'Calle 1 #2',
        ])->assertCreated()
            ->assertJsonPath('provider_id', $chosen)
            ->assertJsonPath('status', 'pending');

        $this->assertDatabaseHas('services', ['client_id' => $client->id, 'provider_id' => $chosen]);
    }

    public function test_requires_address_and_provider_that_offers_the_craft(): void
    {
        $craftId = DB::table('crafts')->insertGetId(['name' => 'Plumbing', 'active' => true]);
        $other = $this->provider(null, 0);

        $this->actingAs(User::factory()->create())->postJson('/users/me/service-requests', [
            'craft_id' => $craftId,
            'description' => 'Leaking pipe',
        ])->assertUnprocessable()->assertJsonValidationErrors(['address', 'provider_id']);

        $this->actingAs(User::factory()->create())->postJson('/users/me/service-requests', [
            'craft_id' => $craftId,
            'provider_id' => $other,
            'description' => 'Leaking pipe',
            'address' => 'Calle 1 #2',
        ])->assertUnprocessable()->assertJsonValidationErrors('provider_id');
    }

    private function provider(?int $craftId, float $latitude): int
    {
        $userId = User::factory()->create()->id;
        $id = DB::table('providers')->insertGetId(['user_id' => $userId, 'available' => true, 'accepting_orders' => true]);
        DB::table('provider_locations')->insert(['provider_id' => $id, 'latitude' => $latitude, 'longitude' => 0]);

        if ($craftId) {
            DB::table('provider_crafts')->insert(['provider_id' => $id, 'craft_id' => $craftId]);
        }

        return $id;
    }
}
