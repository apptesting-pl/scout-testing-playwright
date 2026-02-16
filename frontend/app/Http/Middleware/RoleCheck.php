<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class RoleCheck
{
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $user = Session::get('user');
        if (!$user || !in_array($user['role'], $roles)) {
            abort(403, 'Unauthorized. Required role: ' . implode(' or ', $roles));
        }
        return $next($request);
    }
}
