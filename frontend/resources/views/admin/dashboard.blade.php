@extends('layouts.app')
@section('title', 'Admin Dashboard')
@section('content')
<div data-testid="admin-dashboard">
    <h1 class="text-2xl font-bold mb-6" data-testid="admin-dashboard-title">Admin Dashboard</h1>

    <div class="grid gap-6 md:grid-cols-3 mb-8">
        <div class="bg-white rounded-lg shadow p-6" data-testid="stat-events">
            <h3 class="text-sm text-gray-500 uppercase tracking-wide">Total Events</h3>
            <p class="text-3xl font-bold mt-2">{{ count($events) }}</p>
            <p class="text-sm text-gray-400 mt-1">
                {{ count(array_filter($events, fn($e) => $e['status'] === 'LIVE')) }} live
            </p>
        </div>
        <div class="bg-white rounded-lg shadow p-6" data-testid="stat-users">
            <h3 class="text-sm text-gray-500 uppercase tracking-wide">Total Users</h3>
            <p class="text-3xl font-bold mt-2">{{ count($users) }}</p>
            <p class="text-sm text-gray-400 mt-1">
                {{ count(array_filter($users, fn($u) => $u['role'] === 'SCOUT')) }} scouts
            </p>
        </div>
        <div class="bg-white rounded-lg shadow p-6" data-testid="stat-sports">
            <h3 class="text-sm text-gray-500 uppercase tracking-wide">Sports</h3>
            <p class="text-3xl font-bold mt-2">{{ count($sports) }}</p>
        </div>
    </div>

    <div class="grid md:grid-cols-2 gap-6">
        <a href="{{ route('admin.users') }}" class="bg-white rounded-lg shadow p-6 hover:shadow-md transition block" data-testid="link-users">
            <h3 class="font-semibold text-lg mb-2">User Management</h3>
            <p class="text-gray-500 text-sm">Create and manage scouts, operators, and admins</p>
        </a>
        <a href="{{ route('admin.events') }}" class="bg-white rounded-lg shadow p-6 hover:shadow-md transition block" data-testid="link-events">
            <h3 class="font-semibold text-lg mb-2">Event Management</h3>
            <p class="text-gray-500 text-sm">Schedule events and assign scouts</p>
        </a>
        <a href="{{ route('admin.audit-log') }}" class="bg-white rounded-lg shadow p-6 hover:shadow-md transition block" data-testid="link-audit">
            <h3 class="font-semibold text-lg mb-2">Audit Log</h3>
            <p class="text-gray-500 text-sm">Track all system changes</p>
        </a>
        <a href="{{ route('operator.dashboard') }}" class="bg-white rounded-lg shadow p-6 hover:shadow-md transition block" data-testid="link-operator">
            <h3 class="font-semibold text-lg mb-2">Operator View</h3>
            <p class="text-gray-500 text-sm">Monitor live events (admin has operator access)</p>
        </a>
    </div>
</div>
@endsection
