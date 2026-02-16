@extends('layouts.app')
@section('title', 'Event Management')
@section('content')
<div data-testid="admin-events">
    <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold" data-testid="admin-events-title">Event Management</h1>
        <button onclick="document.getElementById('create-event-modal').classList.remove('hidden')"
                class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" data-testid="btn-create-event">
            + New Event
        </button>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden" data-testid="events-table">
        <table class="w-full text-sm">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-4 py-3 text-left">Event</th>
                    <th class="px-4 py-3 text-left">Status</th>
                    <th class="px-4 py-3 text-left">Coverage</th>
                    <th class="px-4 py-3 text-left">Scheduled</th>
                    <th class="px-4 py-3 text-left">Scout</th>
                </tr>
            </thead>
            <tbody class="divide-y">
                @foreach($events as $event)
                    <tr data-testid="event-row" data-event-id="{{ $event['id'] }}">
                        <td class="px-4 py-3 font-medium" data-testid="event-name">{{ $event['name'] }}</td>
                        <td class="px-4 py-3">
                            <span class="text-xs px-2 py-1 rounded-full
                                @if($event['status'] === 'LIVE') bg-red-100 text-red-800
                                @elseif($event['status'] === 'NOT_STARTED') bg-blue-100 text-blue-800
                                @else bg-gray-100 text-gray-800
                                @endif" data-testid="event-status">{{ $event['status'] }}</span>
                        </td>
                        <td class="px-4 py-3 text-gray-500" data-testid="event-coverage">{{ $event['coverageLevel'] ?? 'BASIC' }}</td>
                        <td class="px-4 py-3 text-gray-500">{{ \Carbon\Carbon::parse($event['scheduledStart'])->format('M d H:i') }}</td>
                        <td class="px-4 py-3 text-gray-500" data-testid="event-scout">{{ $event['scoutName'] ?? '—' }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    {{-- Create Event Modal --}}
    <div id="create-event-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="create-event-modal">
        <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg mx-4">
            <h3 class="text-lg font-bold mb-4">Create New Event</h3>
            <form method="POST" action="{{ route('admin.events.create') }}" data-testid="create-event-form">
                @csrf
                <div class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Event Name</label>
                    <input type="text" name="name" class="w-full border rounded px-3 py-2" placeholder="Team A vs Team B" required data-testid="input-event-name">
                </div>
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Sport</label>
                        <select name="sportId" class="w-full border rounded px-3 py-2" required data-testid="select-sport">
                            @foreach($sports as $sport)
                                <option value="{{ $sport['id'] }}">{{ $sport['name'] }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Coverage Level</label>
                        <select name="coverageLevel" class="w-full border rounded px-3 py-2" data-testid="select-coverage">
                            <option value="BASIC">Basic</option>
                            <option value="DEEPER">Deeper</option>
                            <option value="EXTENDED">Extended</option>
                        </select>
                    </div>
                </div>
                <div class="mb-4">
                    <label class="block text-sm text-gray-600 mb-1">Scheduled Start</label>
                    <input type="datetime-local" name="scheduledStart" class="w-full border rounded px-3 py-2" required data-testid="input-scheduled-start">
                </div>
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Assign Scout</label>
                        <select name="scoutId" class="w-full border rounded px-3 py-2" data-testid="select-scout">
                            <option value="">Unassigned</option>
                            @foreach($users as $u)
                                @if($u['role'] === 'SCOUT')
                                    <option value="{{ $u['id'] }}">{{ $u['fullName'] }} ({{ $u['deviceType'] ?? '?' }})</option>
                                @endif
                            @endforeach
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Assign Operator</label>
                        <select name="operatorId" class="w-full border rounded px-3 py-2" data-testid="select-operator">
                            <option value="">Unassigned</option>
                            @foreach($users as $u)
                                @if($u['role'] === 'OPERATOR')
                                    <option value="{{ $u['id'] }}">{{ $u['fullName'] }}</option>
                                @endif
                            @endforeach
                        </select>
                    </div>
                </div>
                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700" data-testid="submit-create-event">Create Event</button>
                    <button type="button" onclick="document.getElementById('create-event-modal').classList.add('hidden')"
                            class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Cancel</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
