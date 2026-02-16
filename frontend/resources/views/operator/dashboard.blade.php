@extends('layouts.app')
@section('title', 'Operator Dashboard')
@section('content')
<div data-testid="operator-dashboard">
    <div class="flex items-center justify-between mb-6">
        <h1 class="text-2xl font-bold" data-testid="operator-dashboard-title">Live Event Monitoring</h1>
        <span class="text-sm text-gray-500" data-testid="live-count">
            <span class="inline-block w-3 h-3 bg-red-500 rounded-full mr-1 status-live"></span>
            <span id="live-event-count">{{ count($liveEvents) }}</span> live
        </span>
    </div>

    {{-- Live Events Grid --}}
    @if(!empty($liveEvents))
        <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8" data-testid="live-events-grid">
            @foreach($liveEvents as $event)
                <a href="{{ route('operator.event', $event['id']) }}"
                   class="bg-white rounded-lg shadow-md p-4 border-l-4 border-red-500 hover:shadow-lg transition block"
                   data-testid="live-event-card" data-event-id="{{ $event['id'] }}">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-medium px-2 py-1 rounded-full bg-red-100 text-red-800 status-live" data-testid="event-status">LIVE</span>
                    </div>
                    <h3 class="font-semibold" data-testid="event-name">{{ $event['name'] }}</h3>
                    <div class="text-2xl font-bold text-center my-2" data-testid="event-score">
                        {{ $event['homeScore'] ?? 0 }} : {{ $event['awayScore'] ?? 0 }}
                    </div>
                </a>
            @endforeach
        </div>
    @endif

    {{-- All Events --}}
    <h2 class="text-lg font-semibold mb-4">All Events</h2>
    <div class="bg-white rounded-lg shadow overflow-hidden" data-testid="all-events-table">
        <table class="w-full text-sm">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-4 py-3 text-left">Event</th>
                    <th class="px-4 py-3 text-left">Status</th>
                    <th class="px-4 py-3 text-left">Score</th>
                    <th class="px-4 py-3 text-left">Scheduled</th>
                    <th class="px-4 py-3 text-left">Actions</th>
                </tr>
            </thead>
            <tbody class="divide-y">
                @foreach($allEvents as $event)
                    <tr data-testid="event-row" data-event-id="{{ $event['id'] }}">
                        <td class="px-4 py-3 font-medium" data-testid="event-name">{{ $event['name'] }}</td>
                        <td class="px-4 py-3">
                            <span class="text-xs font-medium px-2 py-1 rounded-full
                                @if($event['status'] === 'LIVE') bg-red-100 text-red-800
                                @elseif($event['status'] === 'NOT_STARTED') bg-blue-100 text-blue-800
                                @elseif($event['status'] === 'ENDED') bg-gray-100 text-gray-800
                                @else bg-yellow-100 text-yellow-800
                                @endif" data-testid="event-status">
                                {{ $event['status'] }}
                            </span>
                        </td>
                        <td class="px-4 py-3" data-testid="event-score">-</td>
                        <td class="px-4 py-3 text-gray-500">{{ \Carbon\Carbon::parse($event['scheduledStart'])->format('M d H:i') }}</td>
                        <td class="px-4 py-3">
                            <a href="{{ route('operator.event', $event['id']) }}" class="text-blue-600 hover:underline" data-testid="event-detail-link">Detail</a>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</div>

@push('scripts')
<script>
    // Poll live events and scores every 5 seconds
    setInterval(async () => {
        try {
            const resp = await apiFetch('/operator/api/scores/live');
            const scores = await resp.json();
            // Update live event count
            const liveResp = await apiFetch('/operator/api/events/live');
            const liveEvents = await liveResp.json();
            document.getElementById('live-event-count').textContent = liveEvents.length;
        } catch (err) { console.error('Polling error:', err); }
    }, 5000);
</script>
@endpush
@endsection
