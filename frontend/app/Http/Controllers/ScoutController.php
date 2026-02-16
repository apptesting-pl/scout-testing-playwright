<?php

namespace App\Http\Controllers;

use App\Services\ApiService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class ScoutController extends Controller
{
    protected ApiService $api;

    public function __construct(ApiService $api)
    {
        $this->api = $api;
    }

    public function dashboard()
    {
        $user = Session::get('user');
        $events = $this->api->getEvents(['scout_id' => $user['id']]);
        return view('scout.dashboard', compact('events', 'user'));
    }

    public function eventEntry(int $eventId)
    {
        $event = $this->api->getEvent($eventId);
        if (!$event) abort(404, 'Event not found');

        $timeline = $this->api->getTimeline($eventId);
        $scores = $this->api->getScores($eventId);
        $user = Session::get('user');

        return view('scout.event-entry', compact('event', 'timeline', 'scores', 'user'));
    }

    public function submitEntry(Request $request, int $eventId)
    {
        $data = $request->validate([
            'entry_type' => 'required|string',
            'match_time' => 'nullable|integer',
            'match_clock' => 'nullable|string',
            'competitor' => 'nullable|in:home,away',
            'period' => 'nullable|integer',
            'home_score' => 'nullable|integer',
            'away_score' => 'nullable|integer',
            'players' => 'nullable|string', // JSON string
            'pos_x' => 'nullable|integer',
            'pos_y' => 'nullable|integer',
        ]);

        // Parse players JSON if provided
        if (isset($data['players']) && $data['players']) {
            $data['players'] = $data['players'];
        }

        $result = $this->api->createEntry($eventId, $data);

        if ($request->expectsJson()) {
            return response()->json($result, $result['success'] ? 201 : ($result['status'] ?? 400));
        }

        if ($result['success']) {
            return back()->with('success', 'Entry submitted successfully.');
        }
        return back()->withErrors(['entry' => $result['error']]);
    }

    public function updateStatus(Request $request, int $eventId)
    {
        $data = $request->validate(['status' => 'required|string']);
        $result = $this->api->updateEventStatus($eventId, $data['status']);

        if ($request->expectsJson()) {
            return response()->json($result, $result['success'] ? 200 : 400);
        }

        if ($result['success']) {
            return back()->with('success', 'Status updated.');
        }
        return back()->withErrors(['status' => $result['error']]);
    }

    // AJAX endpoints for polling
    public function apiTimeline(int $eventId)
    {
        return response()->json($this->api->getTimeline($eventId));
    }

    public function apiScores(int $eventId)
    {
        return response()->json($this->api->getScores($eventId));
    }
}
