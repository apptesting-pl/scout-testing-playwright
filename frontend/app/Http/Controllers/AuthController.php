<?php

namespace App\Http\Controllers;

use App\Services\ApiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class AuthController extends Controller
{
    protected ApiService $api;

    public function __construct(ApiService $api)
    {
        $this->api = $api;
    }

    public function showLogin()
    {
        if (Session::has('jwt_token')) {
            return $this->redirectByRole(Session::get('user'));
        }
        return view('auth.login');
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:3',
        ]);

        $result = $this->api->login($request->email, $request->password);

        if ($result['success']) {
            $data = $result['data'];
            $user = [
                'id' => $data['id'],
                'email' => $data['email'],
                'fullName' => $data['fullName'] ?? $data['full_name'] ?? '',
                'role' => $data['role'],
            ];
            Session::put('jwt_token', $data['token']);
            Session::put('user', $user);
            return $this->redirectByRole($user);
        }

        return back()->withErrors(['email' => $result['error']])->withInput();
    }

    public function logout()
    {
        Session::forget(['jwt_token', 'user']);
        return redirect()->route('login')->with('success', 'Logged out successfully.');
    }

    protected function redirectByRole(array $user)
    {
        return match ($user['role']) {
            'SCOUT' => redirect()->route('scout.dashboard'),
            'OPERATOR' => redirect()->route('operator.dashboard'),
            'ADMIN' => redirect()->route('admin.dashboard'),
            default => redirect()->route('login'),
        };
    }
}
