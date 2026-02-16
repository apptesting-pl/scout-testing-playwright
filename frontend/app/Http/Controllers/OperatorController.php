<?php

namespace App\Http\Controllers;

use App\Services\ApiService;
use Illuminate\Http\Request;

class OperatorController extends Controller
{
    protected ApiService $api;

    public function __construct(ApiService $api)
    {
        $this->api = $api;
    }

    public function dashboard()
    {
        $liveEvents = $this->api->getLiveEvents();
        $allEvents = $this->api->getEvents();
        $liveScores = $this->api->getLiveScores();
        return view('operator.dashboard', compact('liveEvents', 'allEvents', 'liveScores'));
    }

    public function eventDetail(int $eventId)
    {
        $event = $this->api->getEvent($eventId);
        if (!$event) abort(404, 'Event not found');

        $timeline = $this->api->getTimeline($eventId);
        $scores = $this->api->getScores($eventId);

        return view('operator.event-detail', compact('event', 'timeline', 'scores'));
    }

    public function confirmEntry(int $entryId)
    {
        $result = $this->api->confirmEntry($entryId);
        if (request()->expectsJson()) {
            return response()->json($result);
        }
        return back()->with($result['success'] ? 'success' : 'error',
            $result['success'] ? 'Entry confirmed.' : $result['error']);
    }

    public function summary(Request $request, int $eventId)
    {
        $data = $request->validate([
            'summary_text' => 'required|string|min:10',
        ]);

        $result = $this->api->createSummary($eventId, $data);
        return back()->with($result['success'] ? 'success' : 'error',
            $result['success'] ? 'Summary saved.' : $result['error']);
    }

    public function approveSummary(int $summaryId)
    {
        $result = $this->api->approveSummary($summaryId);
        return back()->with($result['success'] ? 'success' : 'error',
            $result['success'] ? 'Summary approved.' : $result['error']);
    }

    // AJAX polling endpoints
    public function apiLiveScores()
    {
        return response()->json($this->api->getLiveScores());
    }

    public function apiLiveEvents()
    {
        return response()->json($this->api->getLiveEvents());
    }

    public function apiTimeline(int $eventId)
    {
        return response()->json($this->api->getTimeline($eventId));
    }

    public function apiScores(int $eventId)
    {
        return response()->json($this->api->getScores($eventId));
    }
}
