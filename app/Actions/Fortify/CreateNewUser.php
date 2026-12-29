<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use App\Models\UserEmailAddress;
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
        $input['email'] = EmailAddressNormalizer::normalize($input['email']);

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
            // The unique index is the final concurrency guard. Convert a
            // concurrent duplicate claim into a normal validation response.
            throw ValidationException::withMessages([
                'email' => __('The email address is already in use.'),
            ]);
        }
    }
}
