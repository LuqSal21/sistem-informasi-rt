<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('properties', function (Blueprint $table) {
            $table->unsignedInteger('room_count')->nullable();
        });

        Schema::table('due_rules', function (Blueprint $table) {
            $table->unsignedBigInteger('vacant_amount')->default(50000)->after('amount');
            $table->unsignedBigInteger('amount_per_10_rooms')->default(100000)->after('vacant_amount');
        });

        Schema::create('property_due_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained('properties')->cascadeOnDelete();
            $table->string('effective_period', 7);
            $table->string('status', 20);
            $table->unsignedInteger('room_count')->nullable();
            $table->timestamps();

            $table->unique(['property_id', 'effective_period']);
        });

        $now = now();
        foreach (DB::table('properties')->get() as $property) {
            DB::table('property_due_histories')->insert([
                'property_id' => $property->id,
                'effective_period' => '0001-01',
                'status' => $property->status,
                'room_count' => $property->room_count,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('property_due_histories');

        Schema::table('due_rules', function (Blueprint $table) {
            $table->dropColumn(['vacant_amount', 'amount_per_10_rooms']);
        });

        Schema::table('properties', function (Blueprint $table) {
            $table->dropColumn('room_count');
        });
    }
};
