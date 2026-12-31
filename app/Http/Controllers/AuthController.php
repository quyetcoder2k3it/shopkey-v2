<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $loginField = filter_var($credentials['email'], FILTER_VALIDATE_EMAIL) ? 'email' : 'username';
        $oldSessionId = $request->session()->getId();

        if (Auth::attempt([$loginField => $credentials['email'], 'password' => $credentials['password']], $request->boolean('remember'))) {
            $user = Auth::user();
            if ($user->is_banned) {
                Auth::logout();

                return back()->withErrors(['email' => 'Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.']);
            }

            $request->session()->regenerate();

            // Merge guest cart into user cart
            CartItem::where('session_id', $oldSessionId)->update([
                'user_id' => $user->id,
                'session_id' => null,
            ]);

            return redirect()->intended(route('home'))->with('success', 'Đăng nhập thành công!');
        }

        return back()->withErrors([
            'email' => 'Thông tin đăng nhập không chính xác.',
        ])->onlyInput('email');
    }

    public function showRegister(Request $request): Response
    {
        return Inertia::render('Auth/Register', [
            'refCode' => $request->query('aff', $request->cookie('shopkey_aff', '')),
        ]);
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'username' => ['required', 'string', 'alpha_dash', 'min:3', 'max:40', 'unique:users,username'],
            'email' => ['required', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'ref_code' => ['nullable', 'string', 'max:32'],
        ]);

        $referrer = null;
        $ref = $data['ref_code'] ?: $request->cookie('shopkey_aff');
        if ($ref) {
            $referrer = User::where('ref_code', strtoupper(trim($ref)))->first();
        }

        $oldSessionId = $request->session()->getId();

        $user = User::create([
            'name' => $data['name'],
            'username' => $data['username'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'referred_by' => $referrer?->id,
            'role' => 'user',
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        CartItem::where('session_id', $oldSessionId)->update([
            'user_id' => $user->id,
            'session_id' => null,
        ]);

        return redirect()->route('home')->with('success', 'Đăng ký tài khoản thành công!');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home')->with('success', 'Đã đăng xuất.');
    }
}
