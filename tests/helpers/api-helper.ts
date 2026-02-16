import { APIRequestContext, request } from '@playwright/test';
import { USERS, API } from '../fixtures/test-data';

/**
 * API helper for direct backend communication.
 * Used for test setup/teardown and API-level assertions.
 */
export class ApiHelper {
    private baseUrl: string;
    private context: APIRequestContext | null = null;
    private token: string | null = null;

    constructor(baseUrl?: string) {
        this.baseUrl = baseUrl || process.env.API_URL || 'http://localhost:8080';
    }

    async init(): Promise<void> {
        this.context = await request.newContext({
            baseURL: this.baseUrl,
            extraHTTPHeaders: { 'Content-Type': 'application/json' },
        });
    }

    async dispose(): Promise<void> {
        if (this.context) await this.context.dispose();
    }

    // ─── Auth ───────────────────────────────────
    async login(email: string, password: string): Promise<string> {
        const res = await this.context!.post(API.login, {
            data: { email, password },
        });
        if (!res.ok()) throw new Error(`Login failed: ${res.status()}`);
        const body = await res.json();
        this.token = body.token;
        return body.token;
    }

    async loginAs(role: keyof typeof USERS): Promise<string> {
        const user = USERS[role];
        return this.login(user.email, user.password);
    }

    // ─── Events ─────────────────────────────────
    async getEvents(token?: string): Promise<any[]> {
        const res = await this.authGet(API.events, token);
        return res.json();
    }

    async getLiveEvents(token?: string): Promise<any[]> {
        const res = await this.authGet(API.liveEvents, token);
        return res.json();
    }

    async getEvent(id: number, token?: string): Promise<any> {
        const res = await this.authGet(API.eventById(id), token);
        return res.json();
    }

    async updateEventStatus(id: number, status: string, matchStatus?: string, token?: string): Promise<any> {
        const res = await this.authPut(API.eventStatus(id), { status, matchStatus }, token);
        return res.json();
    }

    // ─── Timeline Entries ───────────────────────
    async getTimeline(eventId: number, token?: string): Promise<any[]> {
        const res = await this.authGet(API.eventTimeline(eventId), token);
        return res.json();
    }

    async submitEntry(eventId: number, data: any, token?: string): Promise<any> {
        const res = await this.authPost(API.eventEntries(eventId), data, token);
        return { status: res.status(), body: res.ok() ? await res.json() : await res.text() };
    }

    async confirmEntry(entryId: number, token?: string): Promise<any> {
        const res = await this.authPut(API.entryConfirm(entryId), {}, token);
        return res.json();
    }

    // ─── Scores ─────────────────────────────────
    async getScores(eventId: number, token?: string): Promise<any> {
        const res = await this.authGet(API.eventScores(eventId), token);
        return res.json();
    }

    async getLiveScores(token?: string): Promise<any[]> {
        const res = await this.authGet(API.liveScores, token);
        return res.json();
    }

    // ─── Users ──────────────────────────────────
    async getUsers(token?: string): Promise<any[]> {
        const res = await this.authGet(API.users, token);
        return res.json();
    }

    async createUser(data: any, token?: string): Promise<any> {
        const res = await this.authPost(API.users, data, token);
        return { status: res.status(), body: res.ok() ? await res.json() : await res.text() };
    }

    // ─── Summary ────────────────────────────────
    async createSummary(eventId: number, text: string, token?: string): Promise<any> {
        const res = await this.authPost(API.eventSummary(eventId), { summaryText: text }, token);
        return res.json();
    }

    async approveSummary(summaryId: number, token?: string): Promise<any> {
        const res = await this.authPut(API.summaryApprove(summaryId), {}, token);
        return res.json();
    }

    // ─── Audit ──────────────────────────────────
    async getAuditLog(token?: string): Promise<any> {
        const res = await this.authGet(API.auditLog, token);
        return res.json();
    }

    // ─── Low-level helpers ──────────────────────
    private async authGet(path: string, token?: string) {
        return this.context!.get(path, {
            headers: { Authorization: `Bearer ${token || this.token}` },
        });
    }

    private async authPost(path: string, data: any, token?: string) {
        return this.context!.post(path, {
            data,
            headers: { Authorization: `Bearer ${token || this.token}` },
        });
    }

    private async authPut(path: string, data: any, token?: string) {
        return this.context!.put(path, {
            data,
            headers: { Authorization: `Bearer ${token || this.token}` },
        });
    }
}
