
// Frontend Service to talk to Backend API

// Generic Response type
interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    user?: any;
}

const BASE_URL = 'http://localhost:5001/api';
const TIMEOUT_MS = 5000; // Reduced timeout for faster fallback perception

const request = async <T>(url: string, method: string = 'GET', body?: any): Promise<ApiResponse<T>> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const options: RequestInit = {
            method,
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal
        };
        if (body) options.body = JSON.stringify(body);

        const response = await fetch(url, options);
        clearTimeout(timeoutId); // Request completed
        
        // Check if response is JSON
        const contentType = response.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
            // Probably a 404 HTML page or Proxy error
            console.warn(`API returned non-JSON response (${response.status})`);
            return { success: false, message: "Invalid Server Response" };
        }

        // Handle non-OK responses that are still JSON
        if (!response.ok) {
            try {
                const errorData = await response.json();
                return { success: false, message: errorData.message || `Server Error: ${response.status}` };
            } catch (e) {
                return { success: false, message: `Server Error: ${response.status}` };
            }
        }

        return await response.json();
    } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') {
            console.warn(`API Timeout (${method} ${url})`);
            return { success: false, message: "Timeout" };
        }
        console.warn(`API Network Error (${method} ${url}):`, error);
        return { success: false, message: "Network Error" };
    }
};

export const api = {
  // Auth
  login: async (username: string, password: string) => {
    return request<any>(`${BASE_URL}/auth/login`, 'POST', { username, password });
  },

  // Initial Load
  getInitialData: async () => {
    return request<any>(`${BASE_URL}/initial-data`);
  },

  // Generic CRUD Helpers
  assets: {
      getAll: () => request(`${BASE_URL}/assets`),
      create: (data: any) => request(`${BASE_URL}/assets`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/assets/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/assets/${id}`, 'DELETE'),
  },
  
  requests: {
      getAll: () => request(`${BASE_URL}/requests`),
      create: (data: any) => request(`${BASE_URL}/requests`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/requests/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/requests/${id}`, 'DELETE'),
  },

  maintenance: {
      getAll: () => request(`${BASE_URL}/maintenance`),
      create: (data: any) => request(`${BASE_URL}/maintenance`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/maintenance/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/maintenance/${id}`, 'DELETE'),
  },

  inventory: {
      getAll: () => request(`${BASE_URL}/inventory`),
      create: (data: any) => request(`${BASE_URL}/inventory`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/inventory/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/inventory/${id}`, 'DELETE'),
  },

  // Settings & Catalogs
  users: {
      create: (data: any) => request(`${BASE_URL}/users`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/users/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/users/${id}`, 'DELETE'),
  },
  roles: {
      create: (data: any) => request(`${BASE_URL}/roles`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/roles/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/roles/${id}`, 'DELETE'),
  },
  branches: {
      create: (data: any) => request(`${BASE_URL}/branches`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/branches/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/branches/${id}`, 'DELETE'),
  },
  departments: {
      create: (data: any) => request(`${BASE_URL}/departments`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/departments/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/departments/${id}`, 'DELETE'),
  },
  suppliers: {
      create: (data: any) => request(`${BASE_URL}/suppliers`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/suppliers/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/suppliers/${id}`, 'DELETE'),
  },
  assetTypes: {
      create: (data: any) => request(`${BASE_URL}/asset-types`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/asset-types/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/asset-types/${id}`, 'DELETE'),
  },
  assetCategories: {
      create: (data: any) => request(`${BASE_URL}/asset-categories`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/asset-categories/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/asset-categories/${id}`, 'DELETE'),
  },
  workflows: {
      create: (data: any) => request(`${BASE_URL}/workflows`, 'POST', data),
      update: (id: string, data: any) => request(`${BASE_URL}/workflows/${id}`, 'PUT', data),
      delete: (id: string) => request(`${BASE_URL}/workflows/${id}`, 'DELETE'),
  }
};
