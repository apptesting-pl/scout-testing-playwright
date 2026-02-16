@extends('layouts.app')
@section('title', $event['name'] ?? 'Event')
@section('content')
<div data-testid="scout-event-entry" data-event-id="{{ $event['id'] }}">
    {{-- Match Header --}}
    <div class="bg-white rounded-lg shadow p-4 mb-4" data-testid="match-header">
        <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-medium px-2 py-1 rounded-full
                @if($event['status'] === 'LIVE') bg-red-100 text-red-800 status-live
                @elseif($event['status'] === 'NOT_STARTED') bg-blue-100 text-blue-800
                @else bg-gray-100 text-gray-800
                @endif" data-testid="match-status">
                {{ $event['status'] }}
            </span>
            <span class="text-sm text-gray-500" data-testid="match-coverage">{{ $event['coverageLevel'] ?? 'BASIC' }}</span>
        </div>

        <h2 class="text-xl font-bold text-center mb-2" data-testid="match-name">{{ $event['name'] }}</h2>

        {{-- Score Display --}}
        <div class="flex items-center justify-center space-x-6 text-3xl font-bold" data-testid="score-display">
            <span data-testid="home-score">{{ $scores['homeScore'] ?? 0 }}</span>
            <span class="text-gray-400">:</span>
            <span data-testid="away-score">{{ $scores['awayScore'] ?? 0 }}</span>
        </div>

        {{-- Match Clock --}}
        <div class="text-center mt-2">
            <span class="text-lg font-mono text-gray-600" data-testid="match-clock" id="match-clock">
                {{ $scores['matchClock'] ?? '00:00' }}
            </span>
        </div>

        {{-- Status Controls --}}
        @if(in_array($event['status'], ['NOT_STARTED', 'LIVE', 'SUSPENDED', 'ENDED']))
            <div class="flex justify-center space-x-2 mt-4" data-testid="status-controls">
                @if($event['status'] === 'NOT_STARTED')
                    <button onclick="changeStatus('LIVE')" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700" data-testid="btn-start-match">Start Match</button>
                @elseif($event['status'] === 'LIVE')
                    <button onclick="changeStatus('SUSPENDED')" class="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700" data-testid="btn-halftime">Half-time</button>
                    <button onclick="changeStatus('ENDED')" class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700" data-testid="btn-end-match">End Match</button>
                @elseif($event['status'] === 'SUSPENDED')
                    <button onclick="changeStatus('LIVE')" class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700" data-testid="btn-resume">Resume</button>
                @elseif($event['status'] === 'ENDED')
                    <button onclick="changeStatus('CLOSED')" class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700" data-testid="btn-close">Close Match</button>
                @endif
            </div>
        @endif
    </div>

    {{-- Quick Entry Buttons --}}
    @if(in_array($event['status'], ['LIVE', 'SUSPENDED']))
        <div class="bg-white rounded-lg shadow p-4 mb-4" data-testid="quick-entry">
            <h3 class="text-sm font-medium text-gray-500 mb-3">Quick Entry</h3>
            <div class="grid grid-cols-3 sm:grid-cols-4 gap-2" data-testid="entry-buttons">
                <button onclick="openEntryForm('score_change')" class="py-3 bg-green-100 text-green-800 rounded-lg font-medium hover:bg-green-200 text-sm" data-testid="btn-goal">⚽ Goal</button>
                <button onclick="openEntryForm('yellow_card')" class="py-3 bg-yellow-100 text-yellow-800 rounded-lg font-medium hover:bg-yellow-200 text-sm" data-testid="btn-yellow-card">🟨 Yellow</button>
                <button onclick="openEntryForm('red_card')" class="py-3 bg-red-100 text-red-800 rounded-lg font-medium hover:bg-red-200 text-sm" data-testid="btn-red-card">🟥 Red</button>
                <button onclick="openEntryForm('corner_kick')" class="py-3 bg-blue-100 text-blue-800 rounded-lg font-medium hover:bg-blue-200 text-sm" data-testid="btn-corner">⛳ Corner</button>
                <button onclick="openEntryForm('free_kick')" class="py-3 bg-indigo-100 text-indigo-800 rounded-lg font-medium hover:bg-indigo-200 text-sm" data-testid="btn-free-kick">🦵 Free Kick</button>
                <button onclick="openEntryForm('offside')" class="py-3 bg-purple-100 text-purple-800 rounded-lg font-medium hover:bg-purple-200 text-sm" data-testid="btn-offside">🚩 Offside</button>
                <button onclick="openEntryForm('substitution')" class="py-3 bg-gray-100 text-gray-800 rounded-lg font-medium hover:bg-gray-200 text-sm" data-testid="btn-substitution">🔄 Sub</button>
                <button onclick="openEntryForm('shot_on_target')" class="py-3 bg-emerald-100 text-emerald-800 rounded-lg font-medium hover:bg-emerald-200 text-sm" data-testid="btn-shot-on">🎯 Shot On</button>
                <button onclick="openEntryForm('shot_off_target')" class="py-3 bg-orange-100 text-orange-800 rounded-lg font-medium hover:bg-orange-200 text-sm" data-testid="btn-shot-off">❌ Shot Off</button>
                <button onclick="openEntryForm('throw_in')" class="py-3 bg-teal-100 text-teal-800 rounded-lg font-medium hover:bg-teal-200 text-sm" data-testid="btn-throw-in">🤾 Throw In</button>
                <button onclick="openEntryForm('penalty_awarded')" class="py-3 bg-rose-100 text-rose-800 rounded-lg font-medium hover:bg-rose-200 text-sm" data-testid="btn-penalty">⚠️ Penalty</button>
                <button onclick="openEntryForm('injury')" class="py-3 bg-pink-100 text-pink-800 rounded-lg font-medium hover:bg-pink-200 text-sm" data-testid="btn-injury">🏥 Injury</button>
            </div>
        </div>
    @endif

    {{-- Entry Form Modal --}}
    <div id="entry-modal" class="hidden fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" data-testid="entry-modal">
        <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <h3 class="text-lg font-bold mb-4" data-testid="modal-title" id="modal-title">New Entry</h3>
            <form id="entry-form" data-testid="entry-form">
                <input type="hidden" id="entry_type" name="entry_type">

                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Team</label>
                        <select name="competitor" id="competitor" class="w-full border rounded px-3 py-2" data-testid="entry-competitor">
                            <option value="">Select...</option>
                            <option value="home">Home</option>
                            <option value="away">Away</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Minute</label>
                        <input type="number" name="match_time" id="match_time" class="w-full border rounded px-3 py-2" min="0" max="120" data-testid="entry-match-time">
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Period</label>
                        <select name="period" id="period" class="w-full border rounded px-3 py-2" data-testid="entry-period">
                            <option value="1">1st Half</option>
                            <option value="2">2nd Half</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Clock</label>
                        <input type="text" name="match_clock" id="match_clock_input" class="w-full border rounded px-3 py-2" placeholder="18:30" data-testid="entry-match-clock">
                    </div>
                </div>

                {{-- Score fields (for score_change) --}}
                <div id="score-fields" class="hidden grid grid-cols-2 gap-4 mb-4" data-testid="score-fields">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Home Score</label>
                        <input type="number" name="home_score" id="home_score" class="w-full border rounded px-3 py-2" min="0" data-testid="entry-home-score">
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Away Score</label>
                        <input type="number" name="away_score" id="away_score" class="w-full border rounded px-3 py-2" min="0" data-testid="entry-away-score">
                    </div>
                </div>

                {{-- Position fields --}}
                <div class="grid grid-cols-2 gap-4 mb-4" data-testid="position-fields">
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Pos X (0-100)</label>
                        <input type="number" name="pos_x" id="pos_x" class="w-full border rounded px-3 py-2" min="0" max="100" data-testid="entry-pos-x">
                    </div>
                    <div>
                        <label class="block text-sm text-gray-600 mb-1">Pos Y (0-100)</label>
                        <input type="number" name="pos_y" id="pos_y" class="w-full border rounded px-3 py-2" min="0" max="100" data-testid="entry-pos-y">
                    </div>
                </div>

                <div class="flex space-x-3">
                    <button type="submit" class="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700" data-testid="entry-submit">Submit Entry</button>
                    <button type="button" onclick="closeEntryForm()" class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300" data-testid="entry-cancel">Cancel</button>
                </div>
            </form>
            <div id="entry-error" class="hidden mt-3 text-red-600 text-sm" data-testid="entry-error"></div>
            <div id="entry-success" class="hidden mt-3 text-green-600 text-sm" data-testid="entry-success"></div>
        </div>
    </div>

    {{-- Timeline --}}
    <div class="bg-white rounded-lg shadow p-4" data-testid="timeline-section">
        <h3 class="text-sm font-medium text-gray-500 mb-3">Timeline</h3>
        <div id="timeline" data-testid="timeline">
            @forelse($timeline as $entry)
                @include('components.timeline-entry', ['entry' => $entry])
            @empty
                <p class="text-gray-400 text-center py-4" data-testid="timeline-empty">No entries yet.</p>
            @endforelse
        </div>
    </div>
</div>

@push('scripts')
<script>
    const EVENT_ID = {{ $event['id'] }};
    const CURRENT_STATUS = '{{ $event['status'] }}';
    let pollingInterval = null;

    // Entry form
    function openEntryForm(type) {
        document.getElementById('entry_type').value = type;
        document.getElementById('modal-title').textContent = 'New Entry: ' + type.replace(/_/g, ' ').toUpperCase();
        document.getElementById('score-fields').classList.toggle('hidden', type !== 'score_change');
        document.getElementById('entry-error').classList.add('hidden');
        document.getElementById('entry-success').classList.add('hidden');
        document.getElementById('entry-modal').classList.remove('hidden');

        // Pre-fill home/away scores with current
        if (type === 'score_change') {
            document.getElementById('home_score').value = document.querySelector('[data-testid="home-score"]').textContent.trim();
            document.getElementById('away_score').value = document.querySelector('[data-testid="away-score"]').textContent.trim();
        }
    }

    function closeEntryForm() {
        document.getElementById('entry-modal').classList.add('hidden');
        document.getElementById('entry-form').reset();
    }

    // Submit entry via AJAX
    document.getElementById('entry-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = {};
        formData.forEach((val, key) => { if (val) data[key] = val; });

        try {
            const resp = await apiFetch(`/scout/event/${EVENT_ID}/entries`, {
                method: 'POST',
                body: JSON.stringify(data),
            });
            const result = await resp.json();

            if (result.success || resp.ok) {
                document.getElementById('entry-success').textContent = 'Entry submitted!';
                document.getElementById('entry-success').classList.remove('hidden');
                document.getElementById('entry-error').classList.add('hidden');
                setTimeout(() => { closeEntryForm(); refreshTimeline(); }, 1000);
            } else {
                document.getElementById('entry-error').textContent = result.error || 'Failed to submit entry';
                document.getElementById('entry-error').classList.remove('hidden');
            }
        } catch (err) {
            document.getElementById('entry-error').textContent = 'Network error: ' + err.message;
            document.getElementById('entry-error').classList.remove('hidden');
        }
    });

    // Status change
    async function changeStatus(newStatus) {
        if (!confirm(`Change match status to ${newStatus}?`)) return;
        try {
            const resp = await apiFetch(`/scout/event/${EVENT_ID}/status`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus }),
            });
            if (resp.ok) {
                location.reload();
            } else {
                const result = await resp.json();
                alert(result.error || 'Failed to change status');
            }
        } catch (err) {
            alert('Network error: ' + err.message);
        }
    }

    // Polling
    async function refreshTimeline() {
        try {
            const resp = await apiFetch(`/scout/api/events/${EVENT_ID}/timeline`);
            const entries = await resp.json();
            const container = document.getElementById('timeline');
            if (entries.length === 0) {
                container.innerHTML = '<p class="text-gray-400 text-center py-4" data-testid="timeline-empty">No entries yet.</p>';
            } else {
                container.innerHTML = entries.map(e => renderTimelineEntry(e)).join('');
            }
        } catch (err) { console.error('Timeline poll failed:', err); }
    }

    async function refreshScores() {
        try {
            const resp = await apiFetch(`/scout/api/events/${EVENT_ID}/scores`);
            const scores = await resp.json();
            if (scores) {
                document.querySelector('[data-testid="home-score"]').textContent = scores.homeScore ?? 0;
                document.querySelector('[data-testid="away-score"]').textContent = scores.awayScore ?? 0;
                if (scores.matchClock) {
                    document.getElementById('match-clock').textContent = scores.matchClock;
                }
            }
        } catch (err) { console.error('Score poll failed:', err); }
    }

    function renderTimelineEntry(entry) {
        const confirmed = entry.confirmed ? '✓' : '○';
        const confirmClass = entry.confirmed ? 'text-green-600' : 'text-gray-400';
        return `
            <div class="flex items-start space-x-3 py-2 border-b last:border-0" data-testid="timeline-entry" data-entry-id="${entry.id}">
                <span class="text-sm font-mono text-gray-500 w-12 flex-shrink-0" data-testid="entry-minute">${entry.matchTime ?? '-'}'</span>
                <span class="text-xs px-2 py-0.5 rounded bg-gray-100 flex-shrink-0" data-testid="entry-type">${entry.entryType.replace(/_/g, ' ')}</span>
                <span class="text-sm flex-1" data-testid="entry-competitor">${entry.competitor ?? ''}</span>
                <span class="text-sm ${confirmClass}" data-testid="entry-confirmed">${confirmed}</span>
            </div>`;
    }

    // Start polling when match is LIVE
    if (['LIVE', 'SUSPENDED'].includes(CURRENT_STATUS)) {
        pollingInterval = setInterval(() => { refreshTimeline(); refreshScores(); }, 5000);
    }
</script>
@endpush
@endsection
