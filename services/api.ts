// services/api.ts
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';

// Base API host (can be overridden by setting global.API_URL in development)
// const DEFAULT_HOST = 'http://192.168.1.5:3001';
const DEFAULT_HOST = 'https://backend-app-attendance.onrender.com';

const getApiHost = () => {
  // Allow an explicit override when needed (e.g., set global.API_URL = 'http://10.0.2.2:3000')
  const override = (global as any).API_URL || process.env.API_URL;
  const host = override || DEFAULT_HOST;

  // On Android emulators, `localhost`/`127.0.0.1` refers to the device, so map to emulator host
  if (Platform.OS === 'android') {
    if (host.includes('localhost')) return host.replace('localhost', '10.0.2.2');
    if (host.includes('127.0.0.1')) return host.replace('127.0.0.1', '10.0.2.2');
  }

  return host;
};

const API_URL = `${getApiHost()}/api`;

console.debug && console.debug('[services/api] Using API_URL:', API_URL);

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token (only for protected routes)
apiClient.interceptors.request.use(
  async (config) => {
    // Don't add token for auth endpoints (login, OTP)
    const isAuthEndpoint = config.url?.includes('/auth/send-otp') || 
                          config.url?.includes('/auth/verify-otp');
    
    if (!isAuthEndpoint) {
      const token = await SecureStore.getItemAsync('token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    console.debug && console.debug('[services/api] Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('[services/api] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    console.debug && console.debug('[services/api] Response:', response.status, response.config.url);
    return response;
  },
  (error: AxiosError) => {
    console.error('[services/api] Response error:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    });
    
    if (error.response) {
      // Server responded with error status
      const message = (error.response.data as any)?.message || error.message || 'Something went wrong';
      const err = new Error(message);
      (err as any).status = error.response.status;
      (err as any).data = error.response.data;
      throw err;
    } else if (error.request) {
      // Request made but no response received
      throw new Error('Network error. Please check your connection.');
    } else {
      // Something happened in setting up the request
      throw new Error(error.message || 'Request failed');
    }
  }
);

// Helper function to handle API calls
const apiCall = async <T = any>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  try {
    const response = await apiClient.request<T>({
      method,
      url,
      data,
      ...config,
    });
    return response.data;
  } catch (error: any) {
    console.error(`[services/api] ${method.toUpperCase()} ${url} failed:`, error.message);
    throw error;
  }
};

// ==================== AUTH APIs ====================

// Test connection
export const testConnection = async () => {
  try {
    return await apiCall('get', '/test');
  } catch (error) {
    console.error('Connection test failed:', error);
    throw error;
  }
};

export const sendOTP = async (email: string) => {
  return apiCall('post', '/auth/send-otp', { email });
};

export const verifyOTP = async (email: string, otp: string) => {
  return apiCall('post', '/auth/verify-otp', { email, otp });
};

export const getUserProfile = async () => {
  return apiCall('get', '/auth/profile');
};

// ==================== ATTENDANCE APIs ====================

export const markAttendance = async (
  type: 'checkin' | 'checkout',
  latitude: number,
  longitude: number
) => {
  return apiCall('post', '/attendance/mark', { type, latitude, longitude });
};

export const getAttendanceRecords = async () => {
  return apiCall('get', '/attendance/records');
};

export const getAttendanceSummary = async (userId?: string | number) => {
  const url = userId 
    ? `/attendance/summary?userId=${userId}`
    : '/attendance/summary';
  return apiCall('get', url);
};

// ==================== EMPLOYEE APIs (Admin only) ====================

export const getEmployees = async () => {
  return apiCall('get', '/employees');
};

export const updateEmployeeRole = async (employeeId: string | number, role: string) => {
  return apiCall('patch', `/employees/${employeeId}/role`, { role });
};

export const deleteEmployee = async (employeeId: string | number) => {
  return apiCall('delete', `/employees/${employeeId}`);
};

export const createEmployee = async (email: string, name: string, role: string = 'employee') => {
  return apiCall('post', '/employees', { email, name, role });
};

export const updateEmployee = async (employeeId: string | number, data: { name?: string; email?: string; role?: string }) => {
  return apiCall('put', `/employees/${employeeId}`, data);
};

// ==================== SETTINGS APIs (Admin only) ====================

export const getOfficeLocation = async () => {
  return apiCall('get', '/settings/office-location');
};

export const updateOfficeLocation = async (latitude: number, longitude: number, radius: number) => {
  return apiCall('put', '/settings/office-location', { latitude, longitude, radius });
};


// ==================== HEALTH CHECK ====================

export const healthCheck = async () => {
  return apiCall('get', '/health');
};

// Export axios instance for advanced use cases
export { apiClient };