@extends('layouts.app')
@section('title', 'Event: ' . ($event['name'] ?? ''))
@section('content')
<div data-testid="operator-event-detail" data-event-id="{{ $event['id'] }}">
    {{-- Event Header --}}
    <div class="bg-white rounded-lg shadow p-6 mb-4" data-testid="event-header">
        <div class="flex items-center justify-between mb-2">
            <a href="{{ route('operator.dashboard') }}" class="text-blue-600 hover:underline text-sm">&larr; Back to Dashboard</a>
            <span class="text-xs font-medium px-2 py-1 rounded-full
                @if($event['status'] === 'LIVE') bg-red-100 text-red-800 status-live
                @elseif($event['status'] === 'NOT_STARTED') bg-blue-100 text-blue-800
                @else bg-gray-100 text-gray-800
                @endif" data-testid="match-status">
                {{ $event['status'] }}
            </span>
        </div>
        <h2 class="text-2xl font-bold text-center" data-testid="match-name">{{ $event['name'] }}</h2>
        <div class="text-4xl font-bold text-center my-4" data-testid="score-display">
            <span data-testid="home-score">{{ $scores['homeScore'] ?? 0 }}</span>
            <span class="text-gray-400 mx-4">:</span>
            <span data-testid="away-score">{{ $scores['awayScore'] ?? 0 }}</span>
        </div>
        <div class="text-center text-gray-500">
            Coverage: <strong data-testid="coverage-level">{{ $event['coverageLevel'] ?? 'BASIC' }}</strong>
            | Scout: <strong data-testid="scout-name">{{ $event['scoutName'] ?? 'Unassigned' }}</strong>
        </div>
    </div>

    <div class="grid md:grid-cols-2 gap-4">
        {{-- Timeline with Confirm/Reject --}}
        <div class="bg-white rounded-lg shadow p-4" data-testid="timeline-panel">
            <h3 class="text-lg font-semibold mb-3">Timeline</h3>
            <div id="timeline" data-testid="timeline">
                @forelse($timeline as $entry)
                    <div class="flex items-start space-x-3 py-3 border-b last:border-0" data-testid="timeline-entry" data-entry-id="{{ $entry['id'] }}">
                        <span class="text-sm font-mono text-gray-500 w-12 flex-shrink-0" data-testid="entry-minute">{{ $entry['matchTime'] ?? '-' }}'</span>
                        <div class="flex-1">
                            <span class="text-xs px-2 py-0.5 rounded bg-gray-100" data-testid="entry-type">{{ str_replace('_', ' ', $entry['entryType']) }}</span>
                            <span class="text-sm text-gray-600 ml-1" data-testid="entry-competitor">{{ $entry['competitor'] ?? '' }}</span>
                            @if(isset($entry['homeScore']) && isset($entry['awayScore']))
                                <span class="text-sm font-bold ml-2" data-testid="entry-score">{{ $entry['homeScore'] }}:{{ $entry['awayScore'] }}</span>
                            @endif
                        </div>
                        <div class="flex-shrink-0 flex items-center space-x-2">
                            @if(!($entry['confirmed'] ?? false))
                                <form method="POST" action="{{ route('operator.entry.confirm', $entry['id']) }}" class="inline">
                                    @csrf @method('PUT')
                                    <button type="submit" class="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200" data-testid="btn-confirm-entry">
                                        ✓ Confirm
                                    </button>
                                </form>
                            @else
                                <span class="text-xs text-green-600 font-medium" data-testid="entry-confirmed">✓ Confirmed</span>
                            @endif
                        </div>
                    </div>
                @empty
                    <p class="text-gray-400 text-center py-4" data-testid="timeline-empty">No entries yet.</p>
                @endforelse
            </div>
        </div>

        {{-- Summary Editor --}}
        <div class="space-y-4">
            <div class="bg-white rounded-lg shadow p-4" data-testid="summary-panel">
                <h3 class="text-lg font-semibold mb-3">Match Summary</h3>
                <form method="POST" action="{{ route('operator.summary.create', $event['id']) }}" data-testid="summary-form">
                    @csrf
                    <textarea name="summary_text" rows="6"
                              class="w-full border rounded-lg p-3 text-sm"
                              placeholder="Write match summary..."
                              data-testid="summary-text">{{ old('summary_text') }}</textarea>
                    <button type="submit" class="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" data-testid="summary-submit">
                        Save Summary
                    </button>
                </form>
            </div>

            {{-- Event Stats --}}
            <div class="bg-white rounded-lg shadow p-4" data-testid="stats-panel">
                <h3 class="text-lg font-semibold mb-3">Quick Stats</h3>
                <div class="text-sm text-gray-600 space-y-1" data-testid="event-stats">
                    <p>Total entries: <strong>{{ count($timeline) }}</strong></p>
                    <p>Confirmed: <strong>{{ count(array_filter($timeline, fn($e) => $e['confirmed'] ?? false)) }}</strong></p>
                    <p>Unconfirmed: <strong>{{ count(array_filter($timeline, fn($e) => !($e['confirmed'] ?? false))) }}</strong></p>
                </div>
            </div>
        </div>
    </div>
</div>

@push('scripts')
<script>
    const EVENT_ID = {{ $event['id'] }};
    // Poll timeline every 5 seconds for LIVE events
    if ('{{ $event['status'] }}' === 'LIVE') {
        setInterval(async () => {
            try {
                const resp = await apiFetch(`/operator/api/events/${EVENT_ID}/timeline`);
                const entries = await resp.json();
                // Could re-render timeline here, but page reload works too
                const scoresResp = await apiFetch(`/operator/api/events/${EVENT_ID}/scores`);
                const scores = await scoresResp.json();
                if (scores) {
                    document.querySelector('[data-testid="home-score"]').textContent = scores.homeScore ?? 0;
                    document.querySelector('[data-testid="away-score"]').textContent = scores.awayScore ?? 0;
                }
            } catch (err) { console.error('Poll error:', err); }
        }, 5000);
    }
</script>
@endpush
@endsection
