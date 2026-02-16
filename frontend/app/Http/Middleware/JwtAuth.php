<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class JwtAuth
{
    public function handle(Request $request, Closure $next)
    {
        if (!Session::has('jwt_token') || !Session::has('user')) {
            return redirect()->route('login')->with('error', 'Please log in first.');
        }
        view()->share('currentUser', Session::get('user'));
        return $next($request);
    }
}
