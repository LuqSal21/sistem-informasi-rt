<?php

namespace Tests\Feature;

use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class CoreSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_core_migrations_create_tables_and_user_property_relation(): void
    {
        foreach (['users', 'personal_access_tokens', 'settings', 'audit_logs', 'properties'] as $table) {
            $this->assertTrue(Schema::hasTable($table), "Expected {$table} table to exist.");
        }

        $property = Property::create([
            'code' => 'A-01',
            'status' => 'occupied',
        ]);
        $user = User::factory()->create(['property_id' => $property->id]);

        $this->assertTrue($user->property->is($property));
        $this->assertTrue($property->users->contains($user));
    }
}
