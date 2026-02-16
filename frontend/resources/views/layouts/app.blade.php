<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'ScoutReport') — ScoutReport</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        sr: { primary: '#1a56db', dark: '#1e293b', accent: '#f59e0b', success: '#10b981', danger: '#ef4444' }
                    }
                }
            }
        }
    </script>
    <style>
        [x-cloak] { display: none !important; }
        .status-live { animation: pulse 2s infinite; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
    </style>
    @stack('styles')
</head>
<body class="bg-gray-100 min-h-screen">
    {{-- Navigation --}}
    @if(Session::has("jwt_token"))
    <nav class="bg-sr-dark text-white shadow-lg" data-testid="main-nav">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">
                <div class="flex items-center space-x-4">
                    <a href="/" class="text-xl font-bold text-sr-accent" data-testid="nav-logo">ScoutReport</a>
                    @if(isset($currentUser))
                        @if($currentUser['role'] === 'SCOUT')
                            <a href="{{ route('scout.dashboard') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-scout-dashboard">My Events</a>
                        @elseif($currentUser['role'] === 'OPERATOR')
                            <a href="{{ route('operator.dashboard') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-operator-dashboard">Dashboard</a>
                        @elseif($currentUser['role'] === 'ADMIN')
                            <a href="{{ route('admin.dashboard') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-admin-dashboard">Dashboard</a>
                            <a href="{{ route('admin.users') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-admin-users">Users</a>
                            <a href="{{ route('admin.events') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-admin-events">Events</a>
                            <a href="{{ route('admin.audit-log') }}" class="px-3 py-2 rounded-md text-sm hover:bg-gray-700" data-testid="nav-admin-audit">Audit Log</a>
                        @endif
                    @endif
                </div>
                <div class="flex items-center space-x-4">
                    @if(isset($currentUser))
                        <span class="text-sm text-gray-300" data-testid="nav-user-info">
                            {{ $currentUser['fullName'] }}
                            <span class="ml-1 px-2 py-0.5 text-xs rounded-full
                                @if($currentUser['role'] === 'SCOUT') bg-blue-600
                                @elseif($currentUser['role'] === 'OPERATOR') bg-green-600
                                @else bg-purple-600
                                @endif" data-testid="nav-user-role">
                                {{ $currentUser['role'] }}
                            </span>
                            @if(isset($currentUser['deviceType']) && $currentUser['deviceType'])
                                <span class="ml-1 px-2 py-0.5 text-xs rounded-full bg-gray-600" data-testid="nav-device-type">
                                    {{ $currentUser['deviceType'] }}
                                </span>
                            @endif
                        </span>
                        <form method="POST" action="{{ route('logout') }}" class="inline">
                            @csrf
                            <button type="submit" class="px-3 py-2 rounded-md text-sm bg-red-600 hover:bg-red-700" data-testid="nav-logout">Logout</button>
                        </form>
                    @endif
                </div>
            </div>
        </div>
    </nav>
    @endif

    {{-- Flash messages --}}
    @if(session('success'))
        <div class="max-w-7xl mx-auto mt-4 px-4" data-testid="flash-success">
            <div class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative">
                {{ session('success') }}
            </div>
        </div>
    @endif

    @if(session('error'))
        <div class="max-w-7xl mx-auto mt-4 px-4" data-testid="flash-error">
            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                {{ session('error') }}
            </div>
        </div>
    @endif

    @if($errors->any())
        <div class="max-w-7xl mx-auto mt-4 px-4" data-testid="flash-errors">
            <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                <ul class="list-disc list-inside">
                    @foreach($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        </div>
    @endif

    {{-- Main content --}}
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        @yield('content')
    </main>

    {{-- Connection status indicator --}}
    <div id="connection-status" class="fixed bottom-4 right-4 hidden" data-testid="connection-status">
        <div class="px-3 py-2 rounded-lg text-sm font-medium shadow-lg" id="connection-badge"></div>
    </div>

    <script>
        const CSRF_TOKEN = document.querySelector('meta[name="csrf-token"]')?.content;

        // Connection monitor
        function updateConnectionStatus(connected) {
            const el = document.getElementById('connection-status');
            const badge = document.getElementById('connection-badge');
            el.classList.remove('hidden');
            if (connected) {
                badge.className = 'px-3 py-2 rounded-lg text-sm font-medium shadow-lg bg-green-100 text-green-800';
                badge.textContent = '● Connected';
                setTimeout(() => el.classList.add('hidden'), 3000);
            } else {
                badge.className = 'px-3 py-2 rounded-lg text-sm font-medium shadow-lg bg-red-100 text-red-800';
                badge.textContent = '● Disconnected';
            }
        }

        // Fetch helper
        async function apiFetch(url, options = {}) {
            try {
                const response = await fetch(url, {
                    headers: {
                        'X-CSRF-TOKEN': CSRF_TOKEN,
                        'Accept': 'application/json',
                        'Content-Type': 'application/json',
                        ...options.headers,
                    },
                    ...options,
                });
                updateConnectionStatus(true);
                return response;
            } catch (err) {
                updateConnectionStatus(false);
                throw err;
            }
        }
    </script>
    @stack('scripts')
</body>
</html>
