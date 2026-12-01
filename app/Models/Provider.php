<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['user_id', 'description', 'photo_url', 'ine_url', 'no_crime_url', 'available', 'accepting_orders', 'km_radius'])]
class Provider extends Model
{
    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'verified' => 'boolean',
            'available' => 'boolean',
            'accepting_orders' => 'boolean',
            'km_radius' => 'integer',
            'avg_rating' => 'decimal:2',
            'reviews_count' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return BelongsToMany<Craft, $this> */
    public function crafts(): BelongsToMany
    {
        return $this->belongsToMany(Craft::class, 'provider_crafts')->withPivot(['price_from', 'experience']);
    }

    /** @return HasMany<Review, $this> */
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }
}
