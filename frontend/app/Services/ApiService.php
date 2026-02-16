<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Session;

class ApiService
{
    protected string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = config('services.backend.url', 'http://localhost:8080');
    }

    protected function headers(): array
    {
        $headers = ['Accept' => 'application/json'];
        if ($token = Session::get('jwt_token')) {
            $headers['Authorization'] = 'Bearer ' . $token;
        }
        return $headers;
    }

    protected function snakeToCamel(array $data): array
    {
        $result = [];
        foreach ($data as $key => $value) {
            $camelKey = lcfirst(str_replace('_', '', ucwords($key, '_')));
            $result[$camelKey] = $value;
        }
        return $result;
    }

    public function login(string $email, string $password): array
    {
        $response = Http::withHeaders(['Accept' => 'application/json'])
            ->post("{$this->baseUrl}/api/auth/login", [
                'email' => $email,
                'password' => $password,
            ]);

        if ($response->successful()) {
            return ['success' => true, 'data' => $response->json()];
        }
        return ['success' => false, 'error' => $response->json()['message'] ?? 'Login failed'];
    }

    public function me(): ?array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/auth/me");
        return $response->successful() ? $response->json() : null;
    }

    // === Events ===
    public function getEvents(array $params = []): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/events", $params);
        return $response->successful() ? $response->json() : [];
    }

    public function getEvent(int $id): ?array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/events/{$id}");
        return $response->successful() ? $response->json() : null;
    }

    public function getLiveEvents(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/events/live");
        return $response->successful() ? $response->json() : [];
    }

    public function createEvent(array $data): array
    {
        $response = Http::withHeaders($this->headers())
            ->post("{$this->baseUrl}/api/events", $data);
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed'];
    }

    public function updateEventStatus(int $eventId, string $status): array
    {
        $response = Http::withHeaders($this->headers())
            ->put("{$this->baseUrl}/api/events/{$eventId}/status", ['status' => $status]);
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed', 'status' => $response->status()];
    }

    // === Timeline ===
    public function getTimeline(int $eventId): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/events/{$eventId}/timeline");
        return $response->successful() ? $response->json() : [];
    }

    public function createEntry(int $eventId, array $data): array
    {
        $response = Http::withHeaders($this->headers())
            ->post("{$this->baseUrl}/api/events/{$eventId}/entries", $this->snakeToCamel($data));
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed', 'status' => $response->status()];
    }

    public function confirmEntry(int $entryId): array
    {
        $response = Http::withHeaders($this->headers())
            ->put("{$this->baseUrl}/api/entries/{$entryId}/confirm");
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed'];
    }

    // === Scores ===
    public function getScores(int $eventId): ?array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/events/{$eventId}/scores");
        return $response->successful() ? $response->json() : null;
    }

    public function getLiveScores(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/scores/live");
        return $response->successful() ? $response->json() : [];
    }

    // === Users ===
    public function getUsers(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/users");
        return $response->successful() ? $response->json() : [];
    }

    public function createUser(array $data): array
    {
        $response = Http::withHeaders($this->headers())
            ->post("{$this->baseUrl}/api/users", $data);
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed'];
    }

    // === Admin ===
    public function getSports(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/sports");
        return $response->successful() ? $response->json() : [];
    }

    public function getCompetitions(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/competitions");
        return $response->successful() ? $response->json() : [];
    }

    public function getAuditLog(): array
    {
        $response = Http::withHeaders($this->headers())
            ->get("{$this->baseUrl}/api/audit-log");
        return $response->successful() ? $response->json() : [];
    }

    // === Summaries ===
    public function createSummary(int $eventId, array $data): array
    {
        $response = Http::withHeaders($this->headers())
            ->post("{$this->baseUrl}/api/events/{$eventId}/summary", $data);
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed'];
    }

    public function approveSummary(int $summaryId): array
    {
        $response = Http::withHeaders($this->headers())
            ->put("{$this->baseUrl}/api/summaries/{$summaryId}/approve");
        return $response->successful()
            ? ['success' => true, 'data' => $response->json()]
            : ['success' => false, 'error' => $response->json()['message'] ?? 'Failed'];
    }
}
