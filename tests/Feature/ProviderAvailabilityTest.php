<?php

namespace Tests\Feature;

use App\Models\Provider;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ProviderAvailabilityTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_both_settings_require_authentication_and_a_provider_profile(): void
    {
        $this->patchJson('/providers/me/order-availability', ['accepting_orders' => true])->assertUnauthorized();
        $this->putJson('/providers/me/location', ['latitude' => 0, 'longitude' => 0])->assertUnauthorized();
        $this->deleteJson('/providers/me/location')->assertUnauthorized();

        $this->actingAs(User::factory()->create());
        $this->patchJson('/providers/me/order-availability', ['accepting_orders' => true])->assertNotFound();
        $this->putJson('/providers/me/location', ['latitude' => 0, 'longitude' => 0])->assertNotFound();
        $this->deleteJson('/providers/me/location')->assertNotFound();
    }

    public function test_order_availability_is_independent_and_only_updates_the_authenticated_provider(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $provider = Provider::create(['user_id' => $owner->id]);
        $otherProvider = Provider::create(['user_id' => $other->id]);
        $this->actingAs($owner);

        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false, 'accepting_orders' => false]);
        $this->patchJson('/providers/me/order-availability', [
            'accepting_orders' => true,
            'provider_id' => $otherProvider->id,
            'available' => true,
        ])->assertOk()->assertExactJson(['accepting_orders' => true]);
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false, 'accepting_orders' => true]);
        $this->assertDatabaseHas('providers', ['id' => $otherProvider->id, 'accepting_orders' => false]);

        $this->patchJson('/providers/me/order-availability', ['accepting_orders' => false])
            ->assertOk()->assertExactJson(['accepting_orders' => false]);
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false, 'accepting_orders' => false]);
    }

    public function test_sharing_updating_and_removing_a_location_controls_nearby_visibility(): void
    {
        $owner = User::factory()->create();
        $provider = Provider::create(['user_id' => $owner->id]);
        $client = User::factory()->create();
        $otherProvider = Provider::create(['user_id' => User::factory()->create()->id]);

        $this->actingAs($owner)->putJson('/providers/me/location', [
            'latitude' => 0,
            'longitude' => 0,
            'provider_id' => $otherProvider->id,
        ])->assertNoContent();
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => true, 'accepting_orders' => false]);
        $this->assertDatabaseHas('provider_locations', ['provider_id' => $provider->id, 'latitude' => 0, 'longitude' => 0]);
        $this->assertDatabaseMissing('provider_locations', ['provider_id' => $otherProvider->id]);
        $this->actingAs($client)->postJson('/providers/nearby', ['latitude' => 0, 'longitude' => 0])->assertExactJson([]);

        $this->actingAs($owner)->patchJson('/providers/me/order-availability', ['accepting_orders' => true])->assertOk();
        $this->putJson('/providers/me/location', ['latitude' => 0.001, 'longitude' => 0.002])->assertNoContent();
        $this->assertDatabaseCount('provider_locations', 1);
        $this->assertDatabaseHas('provider_locations', ['provider_id' => $provider->id, 'latitude' => 0.001, 'longitude' => 0.002]);
        $this->actingAs($client)->postJson('/providers/nearby', ['latitude' => 0, 'longitude' => 0])
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $provider->id);

        $this->actingAs($owner)->patchJson('/providers/me/order-availability', ['accepting_orders' => false])->assertOk();
        $this->assertDatabaseHas('provider_locations', ['provider_id' => $provider->id]);
        $this->actingAs($client)->postJson('/providers/nearby', ['latitude' => 0, 'longitude' => 0])->assertExactJson([]);
        $this->actingAs($owner)->patchJson('/providers/me/order-availability', ['accepting_orders' => true])->assertOk();

        $this->actingAs($owner)->deleteJson('/providers/me/location')->assertNoContent();
        $this->deleteJson('/providers/me/location')->assertNoContent();
        $this->assertDatabaseMissing('provider_locations', ['provider_id' => $provider->id]);
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false, 'accepting_orders' => true]);
        $this->actingAs($client)->postJson('/providers/nearby', ['latitude' => 0, 'longitude' => 0])->assertExactJson([]);
    }

    public function test_missing_or_invalid_availability_is_rejected(): void
    {
        $owner = User::factory()->create();
        $provider = Provider::create(['user_id' => $owner->id]);
        $this->actingAs($owner);

        $this->patchJson('/providers/me/order-availability')->assertUnprocessable()->assertJsonValidationErrors('accepting_orders');
        $this->patchJson('/providers/me/order-availability', ['accepting_orders' => 'yes'])->assertUnprocessable()->assertJsonValidationErrors('accepting_orders');
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'accepting_orders' => false]);
    }

    #[TestWith([91, 0, 'latitude'])]
    #[TestWith([-91, 0, 'latitude'])]
    #[TestWith([0, 181, 'longitude'])]
    #[TestWith([0, -181, 'longitude'])]
    #[TestWith(['invalid', 0, 'latitude'])]
    public function test_invalid_location_does_not_make_provider_visible(mixed $latitude, mixed $longitude, string $field): void
    {
        $owner = User::factory()->create();
        $provider = Provider::create(['user_id' => $owner->id]);

        $this->actingAs($owner)->putJson('/providers/me/location', ['latitude' => $latitude, 'longitude' => $longitude])
            ->assertUnprocessable()->assertJsonValidationErrors($field);
        $this->assertDatabaseMissing('provider_locations', ['provider_id' => $provider->id]);
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false]);
    }

    public function test_both_coordinates_are_required_when_sharing_location(): void
    {
        $this->actingAs(User::factory()->create())->putJson('/providers/me/location')
            ->assertUnprocessable()->assertJsonValidationErrors(['latitude', 'longitude']);
    }

    public function test_a_cancelled_visibility_update_rolls_back_location_changes(): void
    {
        $owner = User::factory()->create();
        $provider = Provider::create(['user_id' => $owner->id]);
        Provider::updating(fn () => false);

        try {
            $this->actingAs($owner)->putJson('/providers/me/location', ['latitude' => 1, 'longitude' => 2])
                ->assertStatus(500);
        } finally {
            Provider::flushEventListeners();
        }

        $this->assertDatabaseMissing('provider_locations', ['provider_id' => $provider->id]);
        $this->assertDatabaseHas('providers', ['id' => $provider->id, 'available' => false]);
    }
}
