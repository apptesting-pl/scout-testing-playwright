@extends('layouts.app')
@section('title', 'Audit Log')
@section('content')
<div data-testid="admin-audit-log">
    <h1 class="text-2xl font-bold mb-6" data-testid="audit-log-title">Audit Log</h1>

    <div class="bg-white rounded-lg shadow overflow-hidden" data-testid="audit-table">
        <table class="w-full text-sm">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-4 py-3 text-left">Time</th>
                    <th class="px-4 py-3 text-left">User</th>
                    <th class="px-4 py-3 text-left">Action</th>
                    <th class="px-4 py-3 text-left">Entity</th>
                    <th class="px-4 py-3 text-left">Details</th>
                </tr>
            </thead>
            <tbody class="divide-y">
                @forelse($logs as $log)
                    <tr data-testid="audit-row">
                        <td class="px-4 py-3 text-gray-500 text-xs">{{ $log['createdAt'] ?? '' }}</td>
                        <td class="px-4 py-3" data-testid="audit-user">{{ $log['userId'] ?? '' }}</td>
                        <td class="px-4 py-3">
                            <span class="text-xs px-2 py-1 rounded-full bg-gray-100" data-testid="audit-action">{{ $log['action'] ?? '' }}</span>
                        </td>
                        <td class="px-4 py-3 text-gray-500" data-testid="audit-entity">{{ ($log['entityType'] ?? '') . '#' . ($log['entityId'] ?? '') }}</td>
                        <td class="px-4 py-3 text-xs text-gray-400 max-w-xs truncate" data-testid="audit-details">
                            {{ isset($log['newValue']) ? json_encode($log['newValue']) : '' }}
                        </td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="5" class="px-4 py-8 text-center text-gray-400" data-testid="audit-empty">No audit entries found.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>
    </div>
</div>
@endsection
