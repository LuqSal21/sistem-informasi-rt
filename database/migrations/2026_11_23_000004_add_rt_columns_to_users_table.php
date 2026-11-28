<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->unique();
            $table->string('role', 30)->default('warga')->index();
            $table->json('extra_permissions')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('property_id')->nullable()->constrained('properties')->nullOnDelete();
            $table->timestamp('last_login_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('property_id');
            $table->dropColumn(['phone', 'role', 'extra_permissions', 'is_active', 'last_login_at']);
        });
    }
};
