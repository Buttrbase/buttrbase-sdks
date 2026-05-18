import axios, { AxiosInstance } from 'axios';

export class ButtrBaseClient {
    private api: AxiosInstance;
    private token: string | null = null;
    private version: string = '1.0.0';

    constructor(baseURL: string, options?: { version?: string }) {
        this.version = options?.version || '1.0.0';
        this.api = axios.create({
            baseURL,
            headers: {
                'Content-Type': 'application/json',
                'x-buttrbase-sdk-version': this.version
            }
        });
    }

    public setToken(token: string) {
        this.token = token;
        this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    public setVersion(version: string) {
        this.version = version;
        this.api.defaults.headers.common['x-buttrbase-sdk-version'] = version;
        if (version.startsWith('2.')) {
            this.api.defaults.headers.common['Accept'] = 'application/x-flatbuffers, application/json';
        } else {
            this.api.defaults.headers.common['Accept'] = 'application/json';
        }
    }

    // ── Authentication ───────────────────────────────────────────────
    auth = {
        getStatus: async () => (await this.api.get('/api/auth/status')).data,

        register: async (email: string, password: string, username: string, firstName: string, lastName: string, orgName: string) => {
            const res = await this.api.post('/api/auth/register', {
                email, password, username, first_name: firstName, last_name: lastName, org_name: orgName,
            });
            return res.data;
        },

        login: async (email: string, password: string, orgName?: string) => {
            const res = await this.api.post('/api/auth/login', { email, password, org_name: orgName });
            if (res.data.access_token) this.setToken(res.data.access_token);
            return res.data;
        },

        refresh: async (refreshToken: string) => {
            const res = await this.api.post('/api/auth/refresh', { refresh: refreshToken });
            if (res.data.token) this.setToken(res.data.token);
            return res.data;
        },

        sendOtp: async (email: string) =>
            (await this.api.post('/api/auth/otp', { email })).data,

        verifyOtp: async (email: string, otp: string) => {
            const res = await this.api.post('/api/auth/otp/verify', { email, otp });
            if (res.data.token) this.setToken(res.data.token);
            return res.data;
        },

        sendPhoneOtp: async (phone: string) =>
            (await this.api.post('/api/auth/phone/otp', { phone })).data,

        verifyPhoneOtp: async (phone: string, otp: string) => {
            const res = await this.api.post('/api/auth/phone/otp/verify', { phone, otp });
            if (res.data.token) this.setToken(res.data.token);
            return res.data;
        },

        resetPassword: async (token: string, password: string) =>
            (await this.api.post('/api/auth/reset-password', { token, password })).data,

        changePassword: async (password: string, newPassword: string) =>
            (await this.api.put('/api/auth/change-password', { password, new_password: newPassword })).data,

        lookupOrganizations: async (email: string) =>
            (await this.api.post('/api/auth/organizations/lookup', { email })).data,
    };

    // ── Passkeys (WebAuthn) ──────────────────────────────────────────
    passkeys = {
        registerBegin: async () =>
            (await this.api.post('/api/passkeys/register/begin')).data,

        registerComplete: async (registrationState: string, credential: any) =>
            (await this.api.post('/api/passkeys/register/complete', { registration_state: registrationState, credential })).data,

        authenticateBegin: async () =>
            (await this.api.post('/api/passkeys/authenticate/begin')).data,

        authenticateComplete: async (authState: string, credential: any) =>
            (await this.api.post('/api/passkeys/authenticate/complete', { auth_state: authState, credential })).data,
    };

    // ── Profile ──────────────────────────────────────────────────────
    profile = {
        get: async () => (await this.api.get('/api/profile')).data,
        update: async (data: { fullname?: string; username?: string; phone?: string; time_zone?: string }) =>
            (await this.api.put('/api/profile', data)).data,
    };

    // ── Users ────────────────────────────────────────────────────────
    users = {
        list: async () => (await this.api.get('/api/users')).data,
        get: async (userUuid: string) => (await this.api.get(`/api/users/${userUuid}`)).data,
        update: async (userUuid: string, data: any) => (await this.api.put(`/api/users/${userUuid}`, data)).data,
    };

    // ── Organizations ────────────────────────────────────────────────
    organizations = {
        create: async (name: string, displayName?: string) =>
            (await this.api.post('/api/organizations', { name, org_display_name: displayName })).data,

        update: async (orgUuid: string, data: any) =>
            (await this.api.put(`/api/organizations/${orgUuid}`, data)).data,

        listUsers: async (orgUuid: string) =>
            (await this.api.get(`/api/v2/organizations/${orgUuid}/users`)).data,

        getAddress: async (orgUuid: string) =>
            (await this.api.get(`/api/v2/organizations/${orgUuid}/address`)).data,

        updateAddress: async (orgUuid: string, data: any) =>
            (await this.api.put(`/api/v2/organizations/${orgUuid}/address`, data)).data,
    };

    // ── Apps ─────────────────────────────────────────────────────────
    apps = {
        list: async () => (await this.api.get('/api/apps')).data,
        update: async (appUuid: string, data: { name?: string; redirect_url?: string }) =>
            (await this.api.put(`/api/apps/${appUuid}`, { app_uuid: appUuid, ...data })).data,
        listOrganizations: async (appUuid: string) =>
            (await this.api.get(`/api/apps/${appUuid}/organizations`)).data,
        getClientConfig: async (appId: string) =>
            (await this.api.get(`/api/apps/${appId}/client-config`)).data,
        listUsers: async (appUuid: string, orgUuid: string) =>
            (await this.api.get(`/api/apps/${appUuid}/users?org_uuid=${orgUuid}`)).data,
    };

    // ── Teams ────────────────────────────────────────────────────────
    teams = {
        create: async (name: string, orgUuid: string) =>
            (await this.api.post('/api/teams', { name, org_uuid: orgUuid })).data,
        listForOrg: async (orgUuid: string) =>
            (await this.api.get(`/api/organizations/${orgUuid}/teams`)).data,
        listMembers: async (teamUuid: string) =>
            (await this.api.get(`/api/teams/${teamUuid}/members`)).data,
        addMember: async (teamUuid: string, userUuid: string) =>
            (await this.api.post(`/api/teams/${teamUuid}/members`, { user_uuid: userUuid })).data,
        removeMember: async (teamUuid: string, userUuid: string) =>
            (await this.api.delete(`/api/teams/${teamUuid}/members/${userUuid}`)).data,
    };

    // ── Invitations ──────────────────────────────────────────────────
    invitations = {
        create: async (email: string, orgUuid: string, teamId: number, roleId: number) =>
            (await this.api.post('/api/invitations', { email, org_uuid: orgUuid, team_id: teamId, role_id: roleId })).data,
        listForOrg: async (orgUuid: string) =>
            (await this.api.get(`/api/invitations/${orgUuid}`)).data,
        accept: async (id: number, token: string) =>
            (await this.api.put(`/api/invitations/${id}/accept`, { token })).data,
        delete: async (id: number) =>
            (await this.api.delete(`/api/invitations/${id}`)).data,
    };

    // ── Wallet ───────────────────────────────────────────────────────
    wallet = {
        get: async () => (await this.api.get('/api/wallet')).data,
        setBudget: async (budget: number) =>
            (await this.api.post('/api/wallet/budget', { budget })).data,
        deposit: async (amount: number, description?: string) =>
            (await this.api.post('/api/wallet/deposit', { amount, description })).data,
        withdraw: async (amount: number, description?: string) =>
            (await this.api.post('/api/wallet/withdraw', { amount, description })).data,
        listTransactions: async () =>
            (await this.api.get('/api/wallet/transactions')).data,
        getTransaction: async (id: number) =>
            (await this.api.get(`/api/wallet/transactions/${id}`)).data,
    };

    // ── Subscriptions ────────────────────────────────────────────────
    subscriptions = {
        list: async () => (await this.api.get('/api/subscriptions')).data,
        create: async (data: { name?: string; price_id?: number; provider?: string }) =>
            (await this.api.post('/api/subscriptions', data)).data,
        update: async (id: number, data: any) =>
            (await this.api.put(`/api/subscriptions/${id}`, data)).data,
        cancel: async (id: number) =>
            (await this.api.delete(`/api/subscriptions/${id}`)).data,
    };

    // ── Billing ──────────────────────────────────────────────────────
    billing = {
        getHistory: async () => (await this.api.get('/api/billing/history')).data,
        recordUsage: async (payload: any) =>
            (await this.api.post('/api/billing/metering/record', payload)).data,
    };

    // ── Agent Tokens ─────────────────────────────────────────────────
    agentTokens = {
        list: async (orgId: number) =>
            (await this.api.get(`/api/agent-tokens/${orgId}`)).data,
        create: async (name: string, scopes?: string[], expiresInDays?: number) =>
            (await this.api.post('/api/agent-tokens', { name, scopes, expires_in_days: expiresInDays })).data,
        revoke: async (id: string) =>
            (await this.api.delete(`/api/agent-tokens/${id}`)).data,
    };

    // ── Features ─────────────────────────────────────────────────────
    features = {
        list: async () => (await this.api.get('/api/features')).data,
        listForOrg: async (orgUuid: string) =>
            (await this.api.get(`/api/organizations/${orgUuid}/features`)).data,
        create: async (data: { app?: string; name: string; description?: string; feature_price?: number }) =>
            (await this.api.post('/api/features', data)).data,
        update: async (id: number, data: any) =>
            (await this.api.put(`/api/features/${id}`, data)).data,
        delete: async (id: number) =>
            (await this.api.delete(`/api/features/${id}`)).data,
        toggle: async (orgUuid: string, featureId: number, enabled: boolean) =>
            (await this.api.put(`/api/organizations/${orgUuid}/features/${featureId}`, { enabled })).data,
    };

    // ── Environments ─────────────────────────────────────────────────
    environments = {
        list: async () => (await this.api.get('/api/environments')).data,
        create: async (data: { name: string; type?: string; org_uuid: string; team_id: number }) =>
            (await this.api.post('/api/environments', data)).data,
        update: async (id: number, data: any) =>
            (await this.api.put(`/api/environments/${id}`, data)).data,
        delete: async (id: number) =>
            (await this.api.delete(`/api/environments/${id}`)).data,
    };

    // ── RBAC ─────────────────────────────────────────────────────────
    roles = {
        list: async () => (await this.api.get('/api/roles')).data,
        listPermissions: async () => (await this.api.get('/api/roles/permissions')).data,
        getRolePermissions: async (roleId: number) =>
            (await this.api.get(`/api/roles/${roleId}/permissions`)).data,
        updateRolePermissions: async (roleId: number, permissionIds: number[]) =>
            (await this.api.put(`/api/roles/${roleId}/permissions`, { permissions: permissionIds })).data,
        create: async (name: string, productId?: number) =>
            (await this.api.post('/api/admin/roles', { name, product_id: productId })).data,
        assignPermission: async (roleId: number, permissionId: number) =>
            (await this.api.post(`/api/admin/roles/${roleId}/permissions`, { permission_id: permissionId })).data,
    };

    // ── Custom Data ──────────────────────────────────────────────────
    customData = {
        getForApp: async (appUuid: string) => (await this.api.get(`/api/custom-data/app/${appUuid}`)).data,
        setForApp: async (appUuid: string, data: any) => (await this.api.post(`/api/custom-data/app/${appUuid}`, { data })).data,
        getForOrg: async (orgUuid: string) => (await this.api.get(`/api/custom-data/org/${orgUuid}`)).data,
        setForOrg: async (orgUuid: string, data: any) => (await this.api.post(`/api/custom-data/org/${orgUuid}`, { data })).data,
        getForUser: async (userUuid: string) => (await this.api.get(`/api/custom-data/user/${userUuid}`)).data,
        setForUser: async (userUuid: string, data: any) => (await this.api.post(`/api/custom-data/user/${userUuid}`, { data })).data,
    };

    // ── Prompts ──────────────────────────────────────────────────────
    prompts = {
        list: async (orgUuid?: string) =>
            (await this.api.get('/api/prompts', { params: orgUuid ? { org_uuid: orgUuid } : {} })).data,
        create: async (data: { prompt_text: string; server?: string; org_uuid?: string }) =>
            (await this.api.post('/api/prompts', data)).data,
        update: async (id: number, data: any) =>
            (await this.api.put(`/api/prompts/${id}`, data)).data,
        delete: async (id: number) =>
            (await this.api.delete(`/api/prompts/${id}`)).data,
    };

    // ── Audit Logs ───────────────────────────────────────────────────
    auditLogs = {
        list: async (params?: { app_id?: string; org_uuid?: string; user_id?: number }) =>
            (await this.api.get('/api/audit-logs', { params })).data,
    };

    // ── Help ─────────────────────────────────────────────────────────
    help = {
        listCategories: async () => (await this.api.get('/api/help')).data,
        getCategory: async (slug: string) => (await this.api.get(`/api/help/categories/${slug}`)).data,
        getArticle: async (slug: string) => (await this.api.get(`/api/help/articles/${slug}`)).data,
        search: async (q: string) => (await this.api.get(`/api/help/search?q=${encodeURIComponent(q)}`)).data,
        createArticle: async (data: any) => (await this.api.post('/api/help/admin/articles', data)).data,
        updateArticle: async (id: number, data: any) => (await this.api.put(`/api/help/admin/articles/${id}`, data)).data,
        deleteArticle: async (id: number) => (await this.api.delete(`/api/help/admin/articles/${id}`)).data,
        createCategory: async (data: any) => (await this.api.post('/api/help/admin/categories', data)).data,
        updateCategory: async (id: number, data: any) => (await this.api.put(`/api/help/admin/categories/${id}`, data)).data,
        deleteCategory: async (id: number) => (await this.api.delete(`/api/help/admin/categories/${id}`)).data,
    };

    // ── Entitlements & Pricing ───────────────────────────────────────
    entitlements = {
        check: async (data: any) => (await this.api.post('/api/entitlements/check', data)).data,
        checkBatch: async (data: any) => (await this.api.post('/api/entitlements/check/batch', data)).data,
        effective: async () => (await this.api.get('/api/entitlements/effective')).data,
    };

    pricing = {
        preview: async (data: any) => (await this.api.post('/api/pricing/preview', data)).data,
        quote: async (data: any) => (await this.api.post('/api/pricing/quote', data)).data,
        checkoutSession: async (data: any) => (await this.api.post('/api/pricing/checkout-session', data)).data,
    };

    // ── Devices (Session Management) ─────────────────────────────────
    devices = {
        listAccounts: async (deviceUuid: string) =>
            (await this.api.get(`/api/devices/${deviceUuid}/accounts`)).data,
        addAccount: async (deviceUuid: string, data: any) =>
            (await this.api.post(`/api/devices/${deviceUuid}/accounts`, data)).data,
        switchActiveAccount: async (deviceUuid: string, accountUuid: string) =>
            (await this.api.post(`/api/devices/${deviceUuid}/active-account`, { account_uuid: accountUuid })).data,
        sessionInventory: async (deviceUuid: string) =>
            (await this.api.get(`/api/devices/${deviceUuid}/session-inventory`)).data,
        revokeAll: async (deviceUuid: string) =>
            (await this.api.post(`/api/devices/${deviceUuid}/revoke-all`)).data,
    };

    // ── Search & Discovery ───────────────────────────────────────────
    search = {
        index: async (payload: any) => (await this.api.post('/api/v2/search/index', payload)).data,
        query: async (q: string, options?: any) => (await this.api.post('/api/v2/search/query', { q, ...options })).data,
        getContext: async (q: string, options?: any) => (await this.api.post('/api/v2/search/context', { q, ...options })).data,
        chat: async (q: string, options?: any) => (await this.api.post('/api/v2/search/chat', { q, ...options })).data,
    };

    // ── Webhooks ─────────────────────────────────────────────────────
    webhooks = {
        register: async (url: string, events: string[], orgUuid?: string) =>
            (await this.api.post('/api/v2/webhooks', { url, events, org_uuid: orgUuid })).data,
    };

    // ── AI Gateway ───────────────────────────────────────────────────
    aiGateway = {
        chatCompletions: async (orgUuid: string, provider: string, payload: any) => {
            return (await this.api.post('https://gateway.buttrbase.com/v1/chat/completions', payload, {
                headers: { 'x-buttrbase-target-org': orgUuid, 'x-buttrbase-provider': provider }
            })).data;
        }
    };

    // ── Seed (Dev/Testing) ───────────────────────────────────────────
    seed = {
        full: async (prefix: string) => (await this.api.post('/api/seed/full', { prefix })).data,
        docs: async () => (await this.api.get('/api/seed/full')).data,
    };
}
