<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\LoginRequest;
use App\Http\Requests\Api\V1\RegisterRequest;
use App\Models\User;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    use ApiResponse;

    public function register(RegisterRequest $request)
    {
        $user = User::query()->create([
            'name' => $request->string('name'),
            'email' => $request->string('email'),
            'password' => Hash::make($request->string('password')),
        ]);

        $token = $user->createToken('web')->plainTextToken;

        return $this->success([
            'token' => $token,
            'user' => $user,
        ], 'Registered successfully', 201);
    }

    public function login(LoginRequest $request)
    {
        $user = User::query()->where('email', $request->string('email'))->first();

        if (!$user || !Hash::check($request->string('password'), $user->password)) {
            return $this->error('Invalid credentials', status: 401);
        }

        $token = $user->createToken($request->string('device_name', 'web')->value())->plainTextToken;

        return $this->success([
            'token' => $token,
            'user' => $user->load('memberships.roles'),
        ], 'Logged in');
    }

    public function logout(Request $request)
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->success(message: 'Logged out');
    }

    public function me(Request $request)
    {
        return $this->success($request->user()->load('memberships.workspace', 'memberships.roles'));
    }

    public function sessions(Request $request)
    {
        return $this->success($request->user()->tokens()->latest()->get(['id', 'name', 'last_used_at', 'created_at']));
    }
}


