<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\TwoFactorService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)->letters()->numbers()],
            'role' => ['required', Rule::in(['student', 'company'])],
            'phone' => ['nullable', 'string', 'max:30'],
            'locale' => ['nullable', Rule::in(config('stagetrack.locales'))],
            // Étudiant
            'filiere' => ['nullable', 'string', 'max:120'],
            'niveau' => ['nullable', 'string', 'max:60'],
            'ville' => ['nullable', 'string', 'max:80'],
            // Entreprise
            'raison_sociale' => ['required_if:role,company', 'nullable', 'string', 'max:160'],
            'secteur' => ['nullable', 'string', 'max:120'],
        ]);

        $user = DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => $data['name'],
                'email' => $data['email'],
                'password' => $data['password'],
                'role' => $data['role'],
                // Les étudiants sont actifs tout de suite, les entreprises attendent la validation admin.
                'status' => $data['role'] === 'company' ? 'pending' : 'active',
                'phone' => $data['phone'] ?? null,
                'locale' => $data['locale'] ?? app()->getLocale(),
            ]);

            if ($user->isStudent()) {
                $user->studentProfile()->create([
                    'filiere' => $data['filiere'] ?? null,
                    'niveau' => $data['niveau'] ?? null,
                    'ville' => $data['ville'] ?? null,
                ]);
            } else {
                $user->company()->create([
                    'raison_sociale' => $data['raison_sociale'],
                    'secteur' => $data['secteur'] ?? null,
                    'ville' => $data['ville'] ?? null,
                ]);
            }

            return $user;
        });

        return response()->json([
            'message' => __($user->isCompany() ? 'messages.auth.registered_company' : 'messages.auth.registered'),
            'token' => $user->createToken('spa')->plainTextToken,
            'user' => $this->payload($user),
        ], 201);
    }

    public function login(Request $request, TwoFactorService $twoFactor): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => __('messages.auth.invalid_credentials')], 422);
        }
        if ($user->status === 'suspended') {
            return response()->json(['message' => __('messages.auth.suspended')], 403);
        }

        // Double authentification : pas de jeton avant la saisie du code reçu par e-mail.
        if ($twoFactor->required($user)) {
            return response()->json($twoFactor->start($user));
        }

        return response()->json([
            'token' => $user->createToken('spa')->plainTextToken,
            'user' => $this->payload($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($this->payload($request->user()));
    }

    public function updateMe(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:30'],
            'locale' => ['sometimes', Rule::in(config('stagetrack.locales'))],
            'current_password' => ['required_with:password', 'current_password:sanctum'],
            'password' => ['sometimes', 'confirmed', Password::min(8)->letters()->numbers()],
        ]);
        unset($data['current_password']);
        $user->update($data);

        return response()->json($this->payload($user));
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => __('messages.auth.logged_out')]);
    }

    private function payload(User $user): array
    {
        return self::payloadFor($user);
    }

    /** Utilisateur renvoyé au frontend (connexion, inscription, code de double authentification). */
    public static function payloadFor(User $user): array
    {
        $user->load($user->isStudent() ? 'studentProfile' : 'company');

        return [
            ...$user->toArray(),
            'profile_completion' => $user->studentProfile?->completion(),
            'company_validated' => $user->isCompany() ? $user->company?->isValidated() : null,
            'unread_notifications' => $user->unreadNotifications()->count(),
        ];
    }
}
