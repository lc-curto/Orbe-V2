<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_preferences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->char('currency_code', 3)->nullable();
            $table->string('timezone', 64)->nullable();
            $table->string('appearance', 16)->default('system');
            $table->boolean('values_visible')->default(true);
            $table->string('transactions_default_view', 24)->default('transactions');
            $table->timestamps();
        });

        DB::table('users')->orderBy('id')->chunkById(100, function ($users): void {
            $timestamp = now();

            foreach ($users as $user) {
                DB::table('user_preferences')->insert([
                    'user_id' => $user->id,
                    'currency_code' => null,
                    'timezone' => null,
                    'appearance' => 'system',
                    'values_visible' => true,
                    'transactions_default_view' => 'transactions',
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_preferences');
    }
};
