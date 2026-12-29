<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Models\UserEmailAddress;
use App\Services\EmailAddressReservationService;
use App\Support\EmailAddressNormalizer;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /** @param array<string, string> $input */
    public function create(array $input): User
    {
        $input['email'] = EmailAddressNormalizer::normalize($input['email'] ?? '');
        app(EmailAddressReservationService::class)->releaseExpired($input['email']);

        Validator::make($input, [
            ...$this->profileRules(),
            'email' => [
                ...$this->emailRules(),
                Rule::unique(UserEmailAddress::class, 'normalized_email'),
            ],
            'password' => $this->passwordRules(),
        ])->validate();

        try {
            return DB::transaction(function () use ($input): User {
                $user = User::create([
                    'name' => $input['name'],
                    'email' => $input['email'],
                    'password' => $input['password'],
                ]);

                $user->emailAddresses()->create([
                    'normalized_email' => $input['email'],
                    'type' => UserEmailAddress::TYPE_PRIMARY,
                ]);

                return $user;
            });
        } catch (QueryException $exception) {
            // MySQL error 1062 is the unique-index concurrency guard. Do not
            // disguise unrelated database failures as validation errors.
            $driverCode = $exception->errorInfo[1] ?? null;

            if ($exception->getCode() !== '23000' || (int) $driverCode !== 1062) {
                throw $exception;
            }

            throw ValidationException::withMessages([
                'email' => __('The email address is already in use.'),
            ]);
        }
    }
}
