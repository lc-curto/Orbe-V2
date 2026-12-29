<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Fail before issuing MySQL DDL if existing records cannot be migrated.
        $invalid = DB::table('users')
            ->whereNull('email')
            ->orWhereRaw("TRIM(email) = ''")
            ->pluck('id');

        if ($invalid->isNotEmpty()) {
            throw new RuntimeException('Cannot create email claims: users with empty email addresses: '.$invalid->implode(', '));
        }

        $collisions = DB::select(
            'SELECT GROUP_CONCAT(id) AS user_ids
             FROM users
             GROUP BY LOWER(TRIM(email))
             HAVING COUNT(*) > 1'
        );

        if ($collisions !== []) {
            $ids = collect($collisions)->pluck('user_ids')->implode('; ');
            throw new RuntimeException('Cannot create email claims: normalized email collisions for user IDs '.$ids);
        }

        Schema::create('user_email_addresses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $normalizedEmail = $table->string('normalized_email', 255);
            if (DB::getDriverName() === 'mysql') {
                $normalizedEmail->charset('utf8mb4')->collation('utf8mb4_bin');
            }
            $table->enum('type', ['primary', 'pending']);
            $table->timestamps();
            $table->unique('normalized_email', 'user_email_addresses_normalized_email_unique');
            $table->unique(['user_id', 'type'], 'user_email_addresses_user_type_unique');
        });

        Schema::create('email_change_confirmations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $normalizedNewEmail = $table->string('normalized_new_email', 255);
            if (DB::getDriverName() === 'mysql') {
                $normalizedNewEmail->charset('utf8mb4')->collation('utf8mb4_bin');
            }
            $table->char('token_hash', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('consumed_at')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'created_at'], 'email_change_confirmations_user_created_index');
            $table->index(['expires_at', 'consumed_at', 'cancelled_at'], 'email_change_confirmations_lifecycle_index');
        });

        DB::table('users')->select(['id', 'email'])->orderBy('id')->chunkById(500, function ($users): void {
            foreach ($users as $user) {
                DB::table('user_email_addresses')->insert([
                    'user_id' => $user->id,
                    'normalized_email' => mb_strtolower(trim($user->email), 'UTF-8'),
                    'type' => 'primary',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('email_change_confirmations');
        Schema::dropIfExists('user_email_addresses');
    }
};
