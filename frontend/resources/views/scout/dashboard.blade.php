@extends('layouts.app')
@section('title', 'Scout Dashboard')
@section('content')
<div data-testid="scout-dashboard">
    <h1 class="text-2xl font-bold mb-6" data-testid="scout-dashboard-title">My Assigned Events</h1>

    @if(empty($events))
        <div class="bg-white rounded-lg shadow p-8 text-center text-gray-500" data-testid="no-events">
            No events assigned to you.
        </div>
    @else
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            @foreach($events as $event)
                <div class="bg-white rounded-lg shadow p-4 hover:shadow-md transition" data-testid="event-card" data-event-id="{{ $event['id'] }}">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium px-2 py-1 rounded-full
                            @if($event['status'] === 'LIVE') bg-red-100 text-red-800 status-live
                            @elseif($event['status'] === 'NOT_STARTED') bg-blue-100 text-blue-800
                            @elseif($event['status'] === 'ENDED') bg-gray-100 text-gray-800
                            @elseif($event['status'] === 'CLOSED') bg-gray-200 text-gray-600
                            @else bg-yellow-100 text-yellow-800
                            @endif" data-testid="event-status">
                            {{ $event['status'] }}
                        </span>
                        <span class="text-xs text-gray-400" data-testid="event-coverage">
                            {{ $event['coverageLevel'] ?? 'BASIC' }}
                        </span>
                    </div>

                    <h3 class="font-semibold text-lg mb-1" data-testid="event-name">{{ $event['name'] }}</h3>

                    <p class="text-sm text-gray-500 mb-3" data-testid="event-schedule">
                        {{ \Carbon\Carbon::parse($event['scheduledStart'])->format('M d, Y H:i') }}
                    </p>

                    @if(in_array($event['status'], ['NOT_STARTED', 'LIVE', 'SUSPENDED']))
                        <a href="{{ route('scout.event', $event['id']) }}"
                           class="block text-center bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
                           data-testid="event-enter-btn">
                            {{ $event['status'] === 'NOT_STARTED' ? 'Enter Event' : 'Continue Scouting' }}
                        </a>
                    @else
                        <a href="{{ route('scout.event', $event['id']) }}"
                           class="block text-center bg-gray-200 text-gray-700 py-2 px-4 rounded hover:bg-gray-300 transition"
                           data-testid="event-view-btn">
                            View Details
                        </a>
                    @endif
                </div>
            @endforeach
        </div>
    @endif
</div>
@endsection
