import axios, { AxiosInstance, AxiosError } from 'axios';

// Data models
export interface User {
    id: number;
    user_uuid: string;
    email: string;
    org_uuid: string;
    username?: string;
    roles?: string[];
}

export interface Profile {
    id: number;
    user_uuid: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    org_uuid: string;
}

export interface Invoice {
    // Define the Invoice model based on your API response
    [key: string]: any;
}

export interface HelpCategory {
    id: number;
    name: string;
    slug: string;
    description?: string;
    display_order: number;
    visibility: 'public' | 'private';
}

export interface HelpArticle {
    id: number;
    category_id?: number;
    title: string;
    slug: string;
    summary?: string;
    body_markdown: string;
    body_html?: string;
    status: 'draft' | 'published';
    tags?: string[];
    author_id?: number;
    editor_id?: number;
    published_at?: string;
    created_at: string;
    updated_at: string;
    help_category?: HelpCategory;
}

export interface Organization {
    id: number;
    org_uuid: string;
    name: string;
    org_display_name: string;
    app_uuid: string;
    icon_url?: string;
}

export interface Team {
    id: number;
    team_uuid: string;
    org_uuid: string;
    name: string;
}

export interface ApiKey {
    id: number;
    key_uuid: string;
    org_uuid: string;
    name: string;
    access_key: string;
}

export interface OrgAddress {
    id: number;
    org_uuid: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

export interface Subscription {
    id: number;
    user_id: number;
    user_uuid?: string;
    price_id?: number;
    provider: string;
    provider_subscription_id: string;
    status: string;
    created_at: string;
    updated_at: string;
}

export interface UserAccount {
    id: number;
    account_uuid: string;
    device_uuid: string;
    email: string;
    org_name: string;
    org_uuid: string;
    user_uuid?: string;
}

export interface Role {
    id: number;
    name: string;
    product_id: number;
}

export interface Permission {
    id: number;
    name: string;
    description: string;
}

// ... (other models)

// API responses
interface ApiResponse<T> {
    data: T;
}

interface LoginResponse {
    access_token: string;
    user: User;
}

// Error handling
export class ButtrBaseError extends Error {
    constructor(public message: string, public code?: string) {
        super(message);
        this.name = 'ButtrBaseError';
    }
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

        this.api.interceptors.response.use(
            response => response,
            (error: AxiosError) => {
                if (error.response && typeof error.response.data === 'object' && error.response.data && 'error' in error.response.data) {
                    const { message, code } = (error.response.data as any).error;
                    return Promise.reject(new ButtrBaseError(message, code));
                }
                return Promise.reject(error);
            }
        );
    }

    private setAuthHeader(token: string) {
        this.token = token;
        this.api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    public setToken(token: string) {
        this.setAuthHeader(token);
    }

    auth = {
        getStatus: async (): Promise<any> => {
            const response = await this.api.get('/api/auth/status');
            return response.data;
        },
        sendOtp: async (email: string, app: string): Promise<any> => {
            const response = await this.api.post('/api/auth/otp', { email, app });
            return response.data;
        },
        verifyOtp: async (email: string, otp: string, app: string): Promise<any> => {
            const response = await this.api.post('/api/auth/otp/verify', { email, otp, app });
            return response.data;
        },
        sendPhoneOtp: async (phone: string, app: string): Promise<any> => {
            const response = await this.api.post('/api/auth/phone/otp', { phone, app });
            return response.data;
        },
        verifyPhoneOtp: async (phone: string, otp: string, app: string): Promise<any> => {
            const response = await this.api.post('/api/auth/phone/otp/verify', { phone, otp, app });
            return response.data;
        },
        verifyEmail: async (email: string): Promise<any> => {
            const response = await this.api.post('/api/auth/verify-email', { email });
            return response.data;
        },
        activateAccount: async (token: string): Promise<any> => {
            const response = await this.api.post('/api/auth/activate', { token });
            return response.data;
        },
        sendMagicLink: async (email: string, application: string, org_name: string): Promise<any> => {
            const response = await this.api.post('/api/auth/magic-link', { email, application, org_name });
            return response.data;
        },
        resetPassword: async (token: string, password: string): Promise<any> => {
            const response = await this.api.post('/api/auth/reset-password', { token, password });
            return response.data;
        },
        changePassword: async (password: string, new_password: string): Promise<any> => {
            const response = await this.api.put('/api/auth/change-password', { password, new_password });
            return response.data;
        },
        login: async (email: string, password: string, org_name: string): Promise<LoginResponse> => {
            const response = await this.api.post<LoginResponse>('/api/auth/login', { email, password, org_name });
            if (response.data.access_token) {
                this.setAuthHeader(response.data.access_token);
            }
            return response.data;
        },
        register: async (email: string, password: string, org_name: string, username: string, first_name: string, last_name: string): Promise<any> => {
            const response = await this.api.post('/api/auth/register', { email, password, org_name, username, first_name, last_name });
            return response.data;
        },
        // ...
    };

    profile = {
        get: async (): Promise<Profile> => {
            const response = await this.api.get<ApiResponse<Profile>>('/api/profile');
            return response.data.data;
        },
        update: async (data: Partial<Profile>): Promise<Profile> => {
            const response = await this.api.put<ApiResponse<Profile>>('/api/profile', data);
            return response.data.data;
        }
    };

    users = {
        get: async (filters: { email?: string; status?: string; last_login_before?: string; last_login_after?: string; login_type?: string } = {}): Promise<User[]> => {
            const params = new URLSearchParams();
            if (filters.email) params.append('email', filters.email);
            if (filters.status) params.append('status', filters.status);
            if (filters.last_login_before) params.append('last_login_before', filters.last_login_before);
            if (filters.last_login_after) params.append('last_login_after', filters.last_login_after);
            if (filters.login_type) params.append('login_type', filters.login_type);
            const response = await this.api.get<ApiResponse<User[]>>(`/api/users?${params.toString()}`);
            return response.data.data;
        },
        getLevel: async (user_uuid: string): Promise<any> => {
            const response = await this.api.get(`/api/users/${user_uuid}/level`);
            return response.data;
        },
        setLevel: async (user_uuid: string, type: string): Promise<any> => {
            const response = await this.api.post(`/api/users/${user_uuid}/level`, { type });
            return response.data;
        },
        getProfilePicture: async (user_uuid: string): Promise<any> => {
            const response = await this.api.get(`/api/users/${user_uuid}/picture`);
            return response.data;
        },
        uploadProfilePicture: async (user_uuid: string, picture: File): Promise<any> => {
            const formData = new FormData();
            formData.append('picture', picture);
            const response = await this.api.post(`/api/users/${user_uuid}/picture`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data;
        },
        updateStatus: async (user_uuid: string, active: boolean): Promise<any> => {
            const response = await this.api.put(`/api/users/${user_uuid}/status`, { active });
            return response.data;
        },
        updateRole: async (user_uuid: string, role: string): Promise<any> => {
            const response = await this.api.put(`/api/users/${user_uuid}/role`, { role });
            return response.data;
        },
        // ...
    };

    billing = {
        checkout: async (priceId: string, couponCode?: string, addOns?: string[]): Promise<{ id: string, url: string }> => {
            const response = await this.api.post('/api/billing/checkout', { priceId, couponCode, addOns });
            return response.data;
        },
        getHistory: async (): Promise<Invoice[]> => {
            const response = await this.api.get<ApiResponse<Invoice[]>>('/api/billing/history');
            return response.data.data;
        },
        getProviderConfig: async (provider: string): Promise<any> => {
            const response = await this.api.get(`/api/billing/config/${provider}`);
            return response.data;
        },
        addAddOn: async (addOn: any): Promise<any> => {
            const response = await this.api.post('/api/billing/subscriptions/add-on', { addOn });
            return response.data;
        },
        listInvoices: async (): Promise<Invoice[]> => {
            const response = await this.api.get<ApiResponse<Invoice[]>>('/api/billing/invoices');
            return response.data.data;
        }
    };

    help = {
        getOverview: async (): Promise<{ categories: HelpCategory[]; featured: HelpArticle[] }> => {
            const response = await this.api.get('/api/help');
            return response.data;
        },
        search: async (query: string): Promise<{ results: HelpArticle[] }> => {
            const response = await this.api.get(`/api/help/search?q=${query}`);
            return response.data;
        },
        getCategory: async (slug: string): Promise<{ category: HelpCategory; articles: HelpArticle[] }> => {
            const response = await this.api.get(`/api/help/categories/${slug}`);
            return response.data;
        },
        getArticle: async (slug: string): Promise<{ article: HelpArticle }> => {
            const response = await this.api.get(`/api/help/articles/${slug}`);
            return response.data;
        },
        trackView: async (slug: string, contextKey?: string): Promise<{ ok: boolean }> => {
            const response = await this.api.post(`/api/help/articles/${slug}/view`, { context_key: contextKey });
            return response.data;
        },
        submitFeedback: async (slug: string, rating: 'up' | 'down', comment?: string): Promise<{ ok: boolean }> => {
            const response = await this.api.post(`/api/help/articles/${slug}/feedback`, { rating, comment });
            return response.data;
        },
        admin: {
            listArticles: async (status?: 'draft' | 'published', categoryId?: number): Promise<{ items: HelpArticle[] }> => {
                const params = new URLSearchParams();
                if (status) params.append('status', status);
                if (categoryId) params.append('category_id', categoryId.toString());
                const response = await this.api.get(`/api/help/admin/articles?${params.toString()}`);
                return response.data;
            },
            upsertArticle: async (article: Partial<HelpArticle>): Promise<{ article: HelpArticle }> => {
                const response = await this.api.post('/api/help/admin/articles', article);
                return response.data;
            },
            deleteArticle: async (id: number): Promise<{ ok: boolean }> => {
                const response = await this.api.delete(`/api/help/admin/articles/${id}`);
                return response.data;
            },
            listCategories: async (): Promise<{ items: HelpCategory[] }> => {
                const response = await this.api.get('/api/help/admin/categories');
                return response.data;
            },
            upsertCategory: async (category: Partial<HelpCategory>): Promise<{ category: HelpCategory }> => {
                const response = await this.api.post('/api/help/admin/categories', category);
                return response.data;
            },
            deleteCategory: async (id: number): Promise<{ ok: boolean }> => {
                const response = await this.api.delete(`/api/help/admin/categories/${id}`);
                return response.data;
            }
        }
    };

    subscriptions = {
        create: async (data: Partial<Subscription>): Promise<Subscription> => {
            const response = await this.api.post<ApiResponse<Subscription>>('/api/subscriptions', data);
            return response.data.data;
        },
        list: async (): Promise<Subscription[]> => {
            const response = await this.api.get<ApiResponse<Subscription[]>>('/api/subscriptions');
            return response.data.data;
        },
        update: async (id: number, data: Partial<Subscription>): Promise<Subscription> => {
            const response = await this.api.put<ApiResponse<Subscription>>(`/api/subscriptions/${id}`, data);
            return response.data.data;
        },
        delete: async (id: number): Promise<void> => {
            await this.api.delete(`/api/subscriptions/${id}`);
        }
    };

    devices = {
        getAccounts: async (deviceUuid: string): Promise<UserAccount[]> => {
            const response = await this.api.get<ApiResponse<UserAccount[]>>(`/api/devices/${deviceUuid}/accounts`);
            return response.data.data;
        },
        addAccount: async (deviceUuid: string, data: { email: string; org_name: string; org_uuid: string; user_uuid: string }): Promise<UserAccount> => {
            const response = await this.api.post<ApiResponse<UserAccount>>(`/api/devices/${deviceUuid}/accounts`, data);
            return response.data.data;
        },
        switchActiveAccount: async (deviceUuid: string, accountUuid: string): Promise<{ message: string }> => {
            const response = await this.api.post(`/api/devices/${deviceUuid}/active-account`, { account_uuid: accountUuid });
            return response.data.data;
        },
        addAccountsBulk: async (deviceUuid: string, data: { email: string; user_uuid: string; appId: string }): Promise<UserAccount[]> => {
            const response = await this.api.post<ApiResponse<UserAccount[]>>(`/api/devices/${deviceUuid}/accounts/bulk`, data);
            return response.data.data;
        },
        deleteAccount: async (deviceUuid: string, accountUuid: string): Promise<void> => {
            await this.api.delete(`/api/devices/${deviceUuid}/accounts/${accountUuid}`);
        },
        deleteAllAccounts: async (deviceUuid: string): Promise<void> => {
            await this.api.delete(`/api/devices/${deviceUuid}/accounts`);
        }
    };

    // ... other namespaces

    organizations = {
        create: async (name: string, displayName: string): Promise<Organization> => {
            const response = await this.api.post<ApiResponse<Organization>>('/api/v2/organizations', { name, org_display_name: displayName });
            return response.data.data;
        },
        list: async (): Promise<Organization[]> => {
            const response = await this.api.get<ApiResponse<Organization[]>>('/api/v2/organizations');
            return response.data.data;
        },
        listUsers: async (orgUuid: string): Promise<User[]> => {
            const response = await this.api.get<ApiResponse<User[]>>(`/api/v2/organizations/${orgUuid}/users`);
            return response.data.data;
        },
        update: async (orgUuid: string, data: Partial<Organization>): Promise<Organization> => {
            const response = await this.api.put<ApiResponse<Organization>>(`/api/v2/organizations/${orgUuid}`, data);
            return response.data.data;
        },
        uploadIcon: async (orgUuid: string, icon: File): Promise<{ icon_url: string }> => {
            const formData = new FormData();
            formData.append('icon', icon);
            const response = await this.api.post(`/api/v2/organizations/${orgUuid}/icon`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return response.data.data;
        },
        delete: async (orgUuid: string): Promise<void> => {
            await this.api.delete(`/api/v2/organizations/${orgUuid}`);
        },
        listApiKeys: async (orgUuid: string): Promise<ApiKey[]> => {
            const response = await this.api.get<ApiResponse<ApiKey[]>>(`/api/v2/organizations/${orgUuid}/api-keys`);
            return response.data.data;
        },
        createApiKey: async (orgUuid: string, name: string): Promise<ApiKey> => {
            const response = await this.api.post<ApiResponse<ApiKey>>(`/api/v2/organizations/${orgUuid}/api-keys`, { name });
            return response.data.data;
        },
        deleteApiKey: async (orgUuid: string, keyUuid: string): Promise<void> => {
            await this.api.delete(`/api/v2/organizations/${orgUuid}/api-keys/${keyUuid}`);
        },
        getAddress: async (orgUuid: string): Promise<OrgAddress> => {
            const response = await this.api.get<ApiResponse<OrgAddress>>(`/api/v2/organizations/${orgUuid}/address`);
            return response.data.data;
        },
        updateAddress: async (orgUuid: string, data: Partial<OrgAddress>): Promise<OrgAddress> => {
            const response = await this.api.post<ApiResponse<OrgAddress>>(`/api/v2/organizations/${orgUuid}/address`, data);
            return response.data.data;
        },
        listTeams: async (orgUuid: string): Promise<Team[]> => {
            const response = await this.api.get<ApiResponse<Team[]>>(`/api/v2/organizations/${orgUuid}/teams`);
            return response.data.data;
        },
        getProductId: async (orgUuid: string): Promise<{ product_id: string }> => {
            const response = await this.api.get(`/api/v2/organizations/${orgUuid}/product`);
            return response.data.data;
        }
    };

    rbac = {
        // App Administrator methods
        getProductPermissions: async (productId: string): Promise<Permission[]> => {
            const response = await this.api.get<ApiResponse<Permission[]>>(`/api/v2/products/${productId}/permissions`);
            return response.data.data;
        },
        createProductRole: async (productId: string, roleData: { name: string; permissions: { id: number }[] }): Promise<Role> => {
            const response = await this.api.post<ApiResponse<Role>>(`/api/v2/products/${productId}/roles`, roleData);
            return response.data.data;
        },

        // Org Administrator methods
        getAssignableRoles: async (orgUuid: string, productId: string): Promise<Role[]> => {
            const response = await this.api.get<ApiResponse<Role[]>>(`/api/v2/organizations/${orgUuid}/products/${productId}/roles`);
            return response.data.data;
        },
        assignRoleToUser: async (orgUuid: string, userUuid: string, roleId: number): Promise<any> => {
            const response = await this.api.put<ApiResponse<any>>(`/api/v2/organizations/${orgUuid}/users/${userUuid}/role`, { roleId });
            return response.data.data;
        },
        listUserRoles: async (orgUuid: string, userUuid: string): Promise<string[]> => {
            const response = await this.api.get<ApiResponse<string[]>>(`/api/v2/organizations/${orgUuid}/users/${userUuid}/roles`);
            return response.data.data;
        },
        removeUserRole: async (orgUuid: string, userUuid: string, roleName: string): Promise<void> => {
            await this.api.delete(`/api/v2/organizations/${orgUuid}/users/${userUuid}/roles/${roleName}`);
        }
    };
}