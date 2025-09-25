import axios, { AxiosInstance } from 'axios';

// ============================================================================
// API Client
// ============================================================================

export class HuggingPlaceClient {
    private api: AxiosInstance;
    private token: string | null = null;

    constructor(baseURL: string) {
        this.api = axios.create({
            baseURL,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }

    private setAuthHeader(token: string) {
        this.token = token;
        this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    // ============================================================================
    // Authentication
    // ============================================================================

    async register(data: any) {
        const response = await this.api.post('/api/users', data);
        if (response.data.access_token) {
            this.setAuthHeader(response.data.access_token);
        }
        return response.data;
    }

    async login(email: string, password: string, org_name: string) {
        const response = await this.api.post('/api/auth/token', { email, password, org_name });
        if (response.data.access_token) {
            this.setAuthHeader(response.data.access_token);
        }
        return response.data;
    }

    // ============================================================================
    // Workspaces
    // ============================================================================

    workspaces = {
        list: async () => {
            const response = await this.api.get('/api/workspaces');
            return response.data;
        },
        create: async (data: any) => {
            const response = await this.api.post('/api/workspaces', data);
            return response.data;
        },
        get: async (id: string) => {
            const response = await this.api.get(`/api/workspaces/${id}`);
            return response.data;
        },
        clone: async (id: string) => {
            const response = await this.api.post(`/api/workspaces/${id}/actions/clone`);
            return response.data;
        },
    };

    // ============================================================================
    // Collections
    // ============================================================================

    collections = {
        list: async (params: any) => {
            const response = await this.api.get('/api/collections', { params });
            return response.data;
        },
        create: async (data: any) => {
            const response = await this.api.post('/api/collections', data);
            return response.data;
        },
        importFromSource: async (data: any) => {
            const response = await this.api.post('/api/collections/import-from-source', data);
            return response.data;
        },
        anonymize: async (id: string, data: any) => {
            const response = await this.api.post(`/api/collections/${id}/actions/anonymize`, data);
            return response.data;
        },
    };

    // ... and so on for all the other resources
}
