<?php

namespace App\Http\Controllers;

use App\Services\ApiService;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    protected ApiService $api;

    public function __construct(ApiService $api)
    {
        $this->api = $api;
    }

    public function dashboard()
    {
        $events = $this->api->getEvents();
        $users = $this->api->getUsers();
        $sports = $this->api->getSports();
        return view('admin.dashboard', compact('events', 'users', 'sports'));
    }

    public function users()
    {
        $users = $this->api->getUsers();
        return view('admin.users', compact('users'));
    }

    public function createUser(Request $request)
    {
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required|min:5',
            'fullName' => 'required|string',
            'role' => 'required|in:SCOUT,OPERATOR,ADMIN',
            'deviceType' => 'nullable|in:HARDPHONE,ISCOUT,XSA,HSCOUT',
        ]);

        $result = $this->api->createUser($data);
        return back()->with($result['success'] ? 'success' : 'error',
            $result['success'] ? 'User created.' : $result['error']);
    }

    public function events()
    {
        $events = $this->api->getEvents();
        $sports = $this->api->getSports();
        $competitions = $this->api->getCompetitions();
        $users = $this->api->getUsers();
        return view('admin.events', compact('events', 'sports', 'competitions', 'users'));
    }

    public function createEvent(Request $request)
    {
        $data = $request->validate([
            'sportId' => 'required|integer',
            'competitionId' => 'nullable|integer',
            'name' => 'required|string',
            'homeTeamId' => 'nullable|integer',
            'awayTeamId' => 'nullable|integer',
            'scheduledStart' => 'required|string',
            'scoutId' => 'nullable|integer',
            'operatorId' => 'nullable|integer',
            'coverageLevel' => 'nullable|in:BASIC,DEEPER,EXTENDED',
        ]);

        $result = $this->api->createEvent($data);
        return back()->with($result['success'] ? 'success' : 'error',
            $result['success'] ? 'Event created.' : $result['error']);
    }

    public function auditLog()
    {
        $logs = $this->api->getAuditLog();
        return view('admin.audit-log', compact('logs'));
    }
}
