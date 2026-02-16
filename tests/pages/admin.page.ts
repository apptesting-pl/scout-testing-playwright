import { Page, Locator, expect } from '@playwright/test';

/**
 * Admin Page Object Model.
 * Test IDs match: resources/views/admin/dashboard.blade.php
 *                 resources/views/admin/users.blade.php
 *                 resources/views/admin/events.blade.php
 *                 resources/views/admin/audit-log.blade.php
 */
export class AdminPage {
    readonly page: Page;

    // ─── Dashboard ─────────────────────
    readonly dashboardTitle: Locator;
    readonly dashboardContainer: Locator;
    readonly statUsers: Locator;
    readonly statEvents: Locator;
    readonly statSports: Locator;
    readonly linkUsers: Locator;
    readonly linkEvents: Locator;
    readonly linkAudit: Locator;
    readonly linkOperator: Locator;

    // ─── Users Management ──────────────
    readonly usersTitle: Locator;
    readonly usersContainer: Locator;
    readonly usersTable: Locator;
    readonly btnCreateUser: Locator;
    readonly createUserModal: Locator;
    readonly createUserForm: Locator;
    readonly inputFullname: Locator;
    readonly inputEmail: Locator;
    readonly inputPassword: Locator;
    readonly selectRole: Locator;
    readonly selectDevice: Locator;
    readonly submitCreateUser: Locator;

    // ─── Events Management ─────────────
    readonly eventsTitle: Locator;
    readonly eventsContainer: Locator;
    readonly eventsTable: Locator;
    readonly btnCreateEvent: Locator;
    readonly createEventModal: Locator;
    readonly createEventForm: Locator;
    readonly inputEventName: Locator;
    readonly selectSport: Locator;
    readonly selectScout: Locator;
    readonly selectOperator: Locator;
    readonly selectCoverage: Locator;
    readonly inputScheduledStart: Locator;
    readonly submitCreateEvent: Locator;

    // ─── Audit Log ─────────────────────
    readonly auditLogTitle: Locator;
    readonly auditLogContainer: Locator;
    readonly auditTable: Locator;
    readonly auditEmpty: Locator;

    constructor(page: Page) {
        this.page = page;

        // Dashboard
        this.dashboardTitle = page.getByTestId('admin-dashboard-title');
        this.dashboardContainer = page.getByTestId('admin-dashboard');
        this.statUsers = page.getByTestId('stat-users');
        this.statEvents = page.getByTestId('stat-events');
        this.statSports = page.getByTestId('stat-sports');
        this.linkUsers = page.getByTestId('link-users');
        this.linkEvents = page.getByTestId('link-events');
        this.linkAudit = page.getByTestId('link-audit');
        this.linkOperator = page.getByTestId('link-operator');

        // Users
        this.usersTitle = page.getByTestId('admin-users-title');
        this.usersContainer = page.getByTestId('admin-users');
        this.usersTable = page.getByTestId('users-table');
        this.btnCreateUser = page.getByTestId('btn-create-user');
        this.createUserModal = page.getByTestId('create-user-modal');
        this.createUserForm = page.getByTestId('create-user-form');
        this.inputFullname = page.getByTestId('input-fullname');
        this.inputEmail = page.getByTestId('input-email');
        this.inputPassword = page.getByTestId('input-password');
        this.selectRole = page.getByTestId('select-role');
        this.selectDevice = page.getByTestId('select-device');
        this.submitCreateUser = page.getByTestId('submit-create-user');

        // Events
        this.eventsTitle = page.getByTestId('admin-events-title');
        this.eventsContainer = page.getByTestId('admin-events');
        this.eventsTable = page.getByTestId('events-table');
        this.btnCreateEvent = page.getByTestId('btn-create-event');
        this.createEventModal = page.getByTestId('create-event-modal');
        this.createEventForm = page.getByTestId('create-event-form');
        this.inputEventName = page.getByTestId('input-event-name');
        this.selectSport = page.getByTestId('select-sport');
        this.selectScout = page.getByTestId('select-scout');
        this.selectOperator = page.getByTestId('select-operator');
        this.selectCoverage = page.getByTestId('select-coverage');
        this.inputScheduledStart = page.getByTestId('input-scheduled-start');
        this.submitCreateEvent = page.getByTestId('submit-create-event');

        // Audit Log
        this.auditLogTitle = page.getByTestId('audit-log-title');
        this.auditLogContainer = page.getByTestId('admin-audit-log');
        this.auditTable = page.getByTestId('audit-table');
        this.auditEmpty = page.getByTestId('audit-empty');
    }

    async gotoDashboard() {
        await this.page.goto('/admin/dashboard');
    }

    async gotoUsers() {
        await this.page.goto('/admin/users');
    }

    async gotoEvents() {
        await this.page.goto('/admin/events');
    }

    async gotoAuditLog() {
        await this.page.goto('/admin/audit-log');
    }

    /** Create a new user */
    async createUser(data: {
        fullName: string; email: string; password: string;
        role: string; deviceType?: string;
    }) {
        await this.btnCreateUser.click();
        await expect(this.createUserModal).toBeVisible();
        await this.inputFullname.fill(data.fullName);
        await this.inputEmail.fill(data.email);
        await this.inputPassword.fill(data.password);
        await this.selectRole.selectOption(data.role);
        if (data.deviceType) {
            await this.selectDevice.selectOption(data.deviceType);
        }
        await this.submitCreateUser.click();
    }

    /** Create a new event */
    async createEvent(data: {
        name: string; sport: string; scout?: string;
        operator?: string; coverage?: string; scheduledStart?: string;
    }) {
        await this.btnCreateEvent.click();
        await expect(this.createEventModal).toBeVisible();
        await this.inputEventName.fill(data.name);
        await this.selectSport.selectOption(data.sport);
        if (data.scout) await this.selectScout.selectOption(data.scout);
        if (data.operator) await this.selectOperator.selectOption(data.operator);
        if (data.coverage) await this.selectCoverage.selectOption(data.coverage);
        if (data.scheduledStart) await this.inputScheduledStart.fill(data.scheduledStart);
        await this.submitCreateEvent.click();
    }

    /** Get user row by email */
    getUserRow(email: string) {
        return this.page.getByTestId('user-row').filter({
            has: this.page.getByTestId('user-email').filter({ hasText: email }),
        });
    }

    /** Get event row by name */
    getEventRow(eventName: string) {
        return this.page.getByTestId('event-row').filter({
            has: this.page.getByTestId('event-name').filter({ hasText: eventName }),
        });
    }

    /** Get audit log rows */
    getAuditRows() {
        return this.page.getByTestId('audit-row');
    }

    /** Count users in table */
    async getUserCount(): Promise<number> {
        return this.page.getByTestId('user-row').count();
    }

    /** Count events in table */
    async getEventCount(): Promise<number> {
        return this.page.getByTestId('event-row').count();
    }
}
