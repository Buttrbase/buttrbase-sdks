import axios, { AxiosInstance } from 'axios';

// Data models
export interface User {
    id: number;
    user_uuid: string;
    email: string;
    org_uuid: string;
    username?: string;
    roles?: string[];
}

export interface Team {
    id: number;
    name: string;
    org_uuid: string;
    team_uuid: string;
}

export interface TeamMember {
    user_uuid: string;
    username: string;
    email: string;
    role: string;
}

export interface Invoice {
    id: number;
    user_id: number;
    subscription_id: number;
    provider: string;
    provider_invoice_id: string;
    amount: number;
    status: string;
    invoice_pdf_url: string;
    created_at: string;
    updated_at: string;
}

export interface Subscription {
    id: number;
    name: string;
    price: number;
    no_of_users: number;
    free_days: number;
}

export interface Organization {
    id: number;
    name: string;
    org_uuid: string;
    // ... other fields
}

export interface ApiKey {
    id: number;
    name: string;
    access_key: string;
    secret_key: string;
    // ... other fields
}

// API responses
interface ApiResponse<T> {
    data: T;
}

interface LoginResponse {
    access_token: string;
    user: User;
}

export class ButtrBaseClient {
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

    // Authentication
    auth = {
        login: async (email: string, password: string, org_name: string): Promise<LoginResponse> => {
            const response = await this.api.post<LoginResponse>('/api/auth/login', { email, password, org_name });
            if (response.data.access_token) {
                this.setAuthHeader(response.data.access_token);
            }
            return response.data;
        },
        register: async (data: any): Promise<any> => {
            const response = await this.api.post('/api/auth/register', data);
            return response.data;
        },
        sendOtp: async (data: any): Promise<any> => {
            const response = await this.api.post('/api/auth/otp', data);
            return response.data;
        },
        verifyOtp: async (data: any): Promise<any> => {
            const response = await this.api.post('/api/auth/otp/verify', data);
            return response.data;
        },
        sendMagicLink: async (data: any): Promise<any> => {
            const response = await this.api.post('/api/auth/magic-link', data);
            return response.data;
        },
        resetPassword: async (data: any): Promise<any> => {
            const response = await this.api.post('/api/auth/reset-password', data);
            return response.data;
        },
        changePassword: async (data: any): Promise<any> => {
            const response = await this.api.put('/api/auth/change-password', data);
            return response.data;
        }
    };

    // Users
    users = {
        get: async (email: string): Promise<User> => {
            const response = await this.api.get<ApiResponse<User>>(`/api/users?email=${email}`);
            return response.data.data;
        },
        updateRole: async (user_uuid: string, role: string): Promise<any> => {
            const response = await this.api.put(`/api/users/${user_uuid}/role`, { role });
            return response.data;
        },
        updateStatus: async (user_uuid: string, active: boolean): Promise<any> => {
            const response = await this.api.put(`/api/users/${user_uuid}/status`, { active });
            return response.data;
        },
        getPicture: async (user_uuid: string): Promise<any> => {
            const response = await this.api.get(`/api/users/${user_uuid}/picture`);
            return response.data;
        },
        uploadPicture: async (user_uuid: string, formData: FormData): Promise<any> => {
            const response = await this.api.post(`/api/users/${user_uuid}/picture`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        }
    };

    // Profile
    profile = {
        update: async (user_uuid: string, data: { first_name?: string; last_name?: string; password?: string; phone?: string }): Promise<User> => {
            const response = await this.api.put<ApiResponse<User>>('/api/profile', { user_uuid, ...data });
            return response.data.data;
        }
    };

    // Organizations
    organizations = {
        create: async (data: any): Promise<Organization> => {
            const response = await this.api.post<ApiResponse<Organization>>('/api/organizations', data);
            return response.data.data;
        },
        listTeams: async (org_uuid: string): Promise<Team[]> => {
            const response = await this.api.get<ApiResponse<Team[]>>(`/api/organizations/${org_uuid}/teams`);
            return response.data.data;
        },
        update: async (org_uuid: string, data: any): Promise<Organization> => {
            const response = await this.api.put<ApiResponse<Organization>>(`/api/organizations/${org_uuid}`, data);
            return response.data.data;
        },
        uploadIcon: async (org_uuid: string, formData: FormData): Promise<any> => {
            const response = await this.api.post(`/api/organizations/${org_uuid}/icon`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        },
        getAddress: async (org_uuid: string): Promise<any> => {
            const response = await this.api.get(`/api/organizations/${org_uuid}/address`);
            return response.data;
        },
        updateAddress: async (org_uuid: string, data: any): Promise<any> => {
            const response = await this.api.post(`/api/organizations/${org_uuid}/address`, data);
            return response.data;
        },
        getApiKeys: async (org_uuid: string): Promise<ApiKey[]> => {
            const response = await this.api.get<ApiResponse<ApiKey[]>>(`/api/organizations/${org_uuid}/api-keys`);
            return response.data.data;
        },
        createApiKey: async (org_uuid: string, name: string): Promise<ApiKey> => {
            const response = await this.api.post<ApiResponse<ApiKey>>(`/api/organizations/${org_uuid}/api-keys`, { name });
            return response.data.data;
        },
        deleteApiKey: async (org_uuid: string, key_id: number): Promise<any> => {
            const response = await this.api.delete(`/api/organizations/${org_uuid}/api-keys/${key_id}`);
            return response.data;
        },
        delete: async (org_uuid: string): Promise<any> => {
            const response = await this.api.delete(`/api/organizations/${org_uuid}`);
            return response.data;
        }
    };

    // Teams
    teams = {
        create: async (data: any): Promise<Team> => {
            const response = await this.api.post<ApiResponse<Team>>('/api/teams', data);
            return response.data.data;
        },
        listMembers: async (teamId: string): Promise<TeamMember[]> => {
            const response = await this.api.get<ApiResponse<TeamMember[]>>(`/api/teams/${teamId}/members`);
            return response.data.data;
        },
        addMember: async (teamId: string, user_uuid: string): Promise<{ message: string }> => {
            const response = await this.api.post<ApiResponse<{ message: string }>>(`/api/teams/${teamId}/members`, { user_uuid });
            return response.data.data;
        },
        removeMember: async (teamId: string, userId: string): Promise<any> => {
            const response = await this.api.delete(`/api/teams/${teamId}/members/${userId}`);
            return response.data;
        },
        delete: async (team_uuid: string): Promise<any> => {
            const response = await this.api.delete(`/api/teams/${team_uuid}`);
            return response.data;
        }
    };

    // Billing
    billing = {
        getHistory: async (): Promise<Invoice[]> => {
            const response = await this.api.get<ApiResponse<Invoice[]>>('/api/billing/history');
            return response.data.data;
        },
        getCards: async (): Promise<any[]> => {
            const response = await this.api.get<ApiResponse<any[]>>('/api/billing/cards');
            return response.data.data;
        },
        addCard: async (stripeToken: string): Promise<any> => {
            const response = await this.api.post('/api/billing/cards', { stripeToken });
            return response.data;
        },
        setDefaultCard: async (card_id: string): Promise<any> => {
            const response = await this.api.put('/api/billing/cards/default', { card_id });
            return response.data;
        }
    };

    // Subscriptions
    subscriptions = {
        createPlan: async (data: any): Promise<Subscription> => {
            const response = await this.api.post<ApiResponse<Subscription>>('/api/subscriptions', data);
            return response.data.data;
        },
        listPlans: async (): Promise<Subscription[]> => {
            const response = await this.api.get<ApiResponse<Subscription[]>>('/api/subscriptions');
            return response.data.data;
        },
        updatePlan: async (id: number, data: any): Promise<Subscription> => {
            const response = await this.api.put<ApiResponse<Subscription>>(`/api/subscriptions/${id}`, data);
            return response.data.data;
        },
        deletePlan: async (id: number): Promise<any> => {
            const response = await this.api.delete(`/api/subscriptions/${id}`);
            return response.data;
        }
    };

    // Downloads
    downloads = {
        emailLinks: async (email: string): Promise<any> => {
            const response = await this.api.post('/api/downloads/email-links', { email });
            return response.data;
        }
    };
}