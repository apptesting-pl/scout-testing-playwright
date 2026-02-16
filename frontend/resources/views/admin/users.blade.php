@extends('layouts.app')
@section('title', 'User Management')
@section('content')
<div data-testid="admin-users">
    <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold" data-testid="admin-users-title">User Management</h1>
        <button onclick="document.getElementById('create-user-modal').classList.remove('hidden')"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" data-testid="btn-create-user">
            + New User
        </button>
    </div>

    {{-- Users Table --}}
    <div class="bg-white rounded-lg shadow overflow-hidden" data-testid="users-table">
        <table class="w-full text-sm">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-4 py-3 text-left">Name</th>
                    <th class="px-4 py-3 text-left">Email</th>
                    <th class="px-4 py-3 text-left">Role</th>
                    <th class="px-4 py-3 text-left">Device</th>
                    <th class="px-4 py-3 text-left">Active</th>
                </tr>
            </thead>
            <tbody class="divide-y">
                @foreach($users as $user)
                    <tr data-testid="user-row" data-user-id="{{ $user['id'] }}">
                        <td class="px-4 py-3 font-medium" data-testid="user-name">{{ $user['fullName'] }}</td>
                        <td class="px-4 py-3 text-gray-500" data-testid="user-email">{{ $user['email'] }}</td>
                        <td class="px-4 py-3">
                            <span class="text-xs px-2 py-1 rounded-full
                                @if($user['role'] === 'SCOUT') bg-blue-100 text-blue-800
                                @elseif($user['role'] === 'OPERATOR') bg-green-100 text-green-800
                                @else bg-purple-100 text-purple-800
                                @endif" data-testid="user-role">
                                {{ $user['role'] }}
                            </span>
                        </td>
                        <td class="px-4 py-3 text-gray-500" data-testid="user-device">{{ $user['deviceType'] ?? '—' }}</td>
                        <td class="px-4 py-3">
                            <span class="{{ ($user['active'] ?? true) ? 'text-green-600' : 'text-red-600' }}" data-testid="user-active">
                                {{ ($user['active'] ?? true) ? '●' : '○' }}
                            </span>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    {{-- Create User Modal --}}
    <div id="create-user-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="create-user-modal">
        <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <h3 class="text-lg font-bold mb-4">Create New User</h3>
            <form method="POST" action="{{ route('admin.users.create') }}" data-testid="create-user-form">
                @csrf
                <div class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Full Name</label>
                    <input type="text" name="fullName" class="w-full border rounded px-3 py-2" required data-testid="input-fullname">
                </div>
                <div class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Email</label>
                    <input type="email" name="email" class="w-full border rounded px-3 py-2" required data-testid="input-email">
                </div>
                <div class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Password</label>
                    <input type="password" name="password" class="w-full border rounded px-3 py-2" required minlength="5" data-testid="input-password">
                </div>
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Role</label>
                        <select name="role" class="w-full border rounded px-3 py-2" required data-testid="select-role">
                            <option value="SCOUT">Scout</option>
                            <option value="OPERATOR">Operator</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Device Type</label>
                        <select name="deviceType" class="w-full border rounded px-3 py-2" data-testid="select-device">
                            <option value="">None</option>
                            <option value="HARDPHONE">Hardphone</option>
                            <option value="ISCOUT">iScout</option>
                            <option value="XSA">XSA</option>
                            <option value="HSCOUT">hScout</option>
                        </select>
                    </div>
                </div>
                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700" data-testid="submit-create-user">Create User</button>
                    <button type="button" onclick="document.getElementById('create-user-modal').classList.add('hidden')"
                            class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Cancel</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
