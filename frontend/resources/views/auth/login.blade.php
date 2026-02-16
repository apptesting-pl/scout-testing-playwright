<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login — ScoutReport</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-900 min-h-screen flex items-center justify-center">
    <div class="w-full max-w-md" data-testid="login-page">
        <div class="text-center mb-8">
            <h1 class="text-4xl font-bold text-amber-400" data-testid="login-title">ScoutReport</h1>
            <p class="text-gray-400 mt-2">Live Sports Scouting Platform</p>
        </div>

        <div class="bg-white rounded-lg shadow-xl p-8" data-testid="login-form-container">
            @if(session('success'))
                <div class="mb-4 bg-green-100 text-green-700 px-4 py-3 rounded" data-testid="login-success">{{ session('success') }}</div>
            @endif

            @if(session('error'))
                <div class="mb-4 bg-red-100 text-red-700 px-4 py-3 rounded" data-testid="login-error">{{ session('error') }}</div>
            @endif

            @if($errors->any())
                <div class="mb-4 bg-red-100 text-red-700 px-4 py-3 rounded" data-testid="login-validation-error">
                    @foreach($errors->all() as $error)
                        <p>{{ $error }}</p>
                    @endforeach
                </div>
            @endif

            <form method="POST" action="{{ route('login.submit') }}" data-testid="login-form">
                @csrf
                <div class="mb-4">
                    <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" id="email" name="email" value="{{ old('email') }}"
                           class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                           placeholder="scout1@scoutreport.test" required autofocus
                           data-testid="login-email">
                </div>

                <div class="mb-6">
                    <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <input type="password" id="password" name="password"
                           class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                           placeholder="••••••" required
                           data-testid="login-password">
                </div>

                <button type="submit"
                        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition font-medium"
                        data-testid="login-submit">
                    Sign In
                </button>
            </form>

            <div class="mt-6 border-t pt-4" data-testid="login-test-accounts">
                <p class="text-xs text-gray-500 font-medium mb-2">Test Accounts:</p>
                <div class="space-y-1 text-xs text-gray-400">
                    <p><code>admin@scoutreport.test</code> / <code>admin123</code> — Admin</p>
                    <p><code>operator1@scoutreport.test</code> / <code>oper123</code> — Operator</p>
                    <p><code>scout1@scoutreport.test</code> / <code>scout123</code> — Scout (iScout)</p>
                    <p><code>scout3@scoutreport.test</code> / <code>scout123</code> — Scout (Hardphone)</p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>
