<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('dues', function (Blueprint $table) {
            // MySQL menolak drop index komposit yang masih dipakai mem-backup foreign key
            // user_id; tambahkan index tunggal dulu supaya FK tetap punya index pengganti.
            $table->index('user_id');
            $table->dropUnique('dues_user_id_due_rule_id_period_unique');
            $table->unique(['property_id', 'period']);
        });
    }

    public function down(): void
    {
        Schema::table('dues', function (Blueprint $table) {
            $table->dropUnique('dues_property_id_period_unique');
            $table->unique(['user_id', 'due_rule_id', 'period']);
            $table->dropIndex(['user_id']);
        });
    }
};
