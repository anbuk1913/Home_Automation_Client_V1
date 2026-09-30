import { User, Room, Pin, RequestState, TemperatureData, ApiResponse } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('token');
};

export const getAdminToken = (): string | null => {
  return localStorage.getItem('adminToken');
};

export const setAdminToken = (token: string): void => {
  localStorage.setItem('adminToken', token);
};

export const removeAdminToken = (): void => {
  localStorage.removeItem('adminToken');
};

export const getAssetUrl = (assetPath: string): string => {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const cleanPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${API_BASE_URL}${cleanPath}`;
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  // Decide whether to send user token or admin token based on endpoint
  const isAdminRoute = endpoint.includes('/admin');
  const token = isAdminRoute ? getAdminToken() || getToken() : getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await response.json();
  if (!response.ok && data.success === false && !data.message) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return data;
}

export const api = {
  // Asset helper
  getAssetUrl,

  // Token helpers
  getToken,
  setToken,
  removeToken,
  getAdminToken,
  setAdminToken,
  removeAdminToken,

  // Auth APIs
  getCurrentUser: () => request<{ authenticated: boolean; user: User | null }>('/api/auth/me'),
  login: async (data: { email: string; password: string }) => {
    const res = await request<ApiResponse<{ user: User }>>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.token) {
      setToken(res.token);
    }
    return res;
  },
  signup: (data: { username: string; email: string; phone?: string; password: string }) =>
    request<ApiResponse>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getOtpStatus: () =>
    request<{ inOtpSession: boolean; email?: string; remainingTime: number; otpError?: string | null }>(
      '/api/auth/otp-status'
    ),
  verifyOtp: async (otp: string) => {
    const res = await request<ApiResponse>('/api/auth/otp', {
      method: 'POST',
      body: JSON.stringify({ otp }),
    });
    if (res.token) {
      setToken(res.token);
    }
    return res;
  },
  resendOtp: () => request<ApiResponse>('/api/auth/otpsend'),
  forgotPasswordCheck: (data: { email: string; password: string }) =>
    request<ApiResponse>('/api/auth/forgot-pass', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  verifyForgotOtp: (otp: string) =>
    request<ApiResponse>('/api/auth/forget-password-otp', {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }),
  resendForgotOtp: () => request<ApiResponse>('/api/auth/forgototpsend'),
  logout: async () => {
    try {
      await request<ApiResponse>('/api/auth/logout', {
        method: 'POST',
      });
    } finally {
      removeToken();
    }
  },

  // User Devices & Rooms
  getDevices: () =>
    request<{ success: boolean; user: User; rooms: Room[]; request: RequestState }>('/api/devices'),
  getRoom: (roomId: string) =>
    request<{ success: boolean; user: User; room: Room }>(`/api/devices/${roomId}`),
  requestBoard: () =>
    request<ApiResponse>('/api/request-board', {
      method: 'PUT',
    }),
  cancelRequest: () =>
    request<ApiResponse>('/api/cancel-request', {
      method: 'PUT',
    }),
  togglePin: (pinId: string, currentState: boolean) =>
    request<{ success: boolean; state: boolean; pinName: string }>(`/api/pins/${pinId}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ currentState }),
    }),
  editRoom: (roomId: string, data: { roomName: string; pins: { pinId: string; name: string }[] }) =>
    request<ApiResponse>(`/api/rooms/${roomId}/edit`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  editPin: (pinId: string, name: string) =>
    request<{ success: boolean; pinName: string }>(`/api/pins/${pinId}/edit`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    }),
  getTemperature: () => request<TemperatureData & { success: boolean }>('/api/temperature'),

  // Admin APIs
  checkAdmin: () => request<{ authenticated: boolean }>('/api/admin/check'),
  adminLogin: async (data: { email: string; password: string }) => {
    const res = await request<ApiResponse>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.token) {
      setAdminToken(res.token);
    }
    return res;
  },
  getAdminUsers: (page: number = 1, search: string = '') =>
    request<{ success: boolean; users: User[]; page: number; totalPages: number; totalUsers: number; search: string }>(
      `/api/admin/users?page=${page}&search=${encodeURIComponent(search)}`
    ),
  editAdminUser: (data: { userId: string; name: string; email: string; phone?: string; isActive: boolean }) =>
    request<ApiResponse>('/api/admin/users/edit', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  addNewClient: (data: { name: string; email: string; password: string; phone?: string; status: string }) =>
    request<ApiResponse>('/api/admin/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getAdminRequests: (page: number = 1, search: string = '') =>
    request<{ success: boolean; users: User[]; page: number; totalPages: number; search: string }>(
      `/api/admin/requests?page=${page}&search=${encodeURIComponent(search)}`
    ),
  createDeviceForUser: (userId: string) =>
    request<ApiResponse<{ pins: string[]; roomId: string }>>('/api/admin/create-device', {
      method: 'POST',
      body: JSON.stringify({ _id: userId }),
    }),
  rejectUserRequest: (userId: string) =>
    request<ApiResponse>('/api/admin/reject-request', {
      method: 'PUT',
      body: JSON.stringify({ _id: userId }),
    }),
  getAdminUserDetail: (userId: string) =>
    request<{ success: boolean; user: User; rooms: Room[] }>(`/api/admin/user/${userId}`),
  adminLogout: async () => {
    try {
      await request<ApiResponse>('/api/admin/logout', {
        method: 'POST',
      });
    } finally {
      removeAdminToken();
    }
  },
};

export default api;
