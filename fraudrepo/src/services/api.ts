import axios from 'axios';
import type { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import type { 
  UserSession, Transaction, Investigation, 
  Customer, DeviceFingerprint, FraudHotspot, FraudPattern 
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT auth headers
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('fortress_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error: AxiosError) => {
  return Promise.reject(error);
});

// Interceptor to handle auth failures (token expiration)
apiClient.interceptors.response.use((response: AxiosResponse) => {
  return response;
}, (error: AxiosError) => {
  if (error.response && error.response.status === 401) {
    localStorage.removeItem('fortress_access_token');
    localStorage.removeItem('fortress_refresh_token');
    // If we're not already at login, reload
    if (!window.location.pathname.includes('/login') && window.location.pathname !== '/') {
      window.location.href = '/';
    }
  }
  return Promise.reject(error);
});

export const api = {
  // Authentication
  async login(email: string, password: string): Promise<UserSession> {
    const response = await apiClient.post<{ access_token: string; refresh_token: string }>('/auth/login', {
      email,
      password,
    });
    localStorage.setItem('fortress_access_token', response.data.access_token);
    localStorage.setItem('fortress_refresh_token', response.data.refresh_token);
    
    // Fetch profile
    return this.getMe();
  },

  async logout(): Promise<void> {
    localStorage.removeItem('fortress_access_token');
    localStorage.removeItem('fortress_refresh_token');
  },

  async getMe(): Promise<UserSession> {
    const response = await apiClient.get<UserSession>('/auth/me');
    return response.data;
  },

  async register(payload: any): Promise<UserSession> {
    const response = await apiClient.post<UserSession>('/auth/register', payload);
    return response.data;
  },

  // Transactions
  async getTransactions(limit = 100): Promise<Transaction[]> {
    const response = await apiClient.get<Transaction[]>(`/transactions?limit=${limit}`);
    return response.data;
  },

  async searchTransactions(params: {
    customer_name?: string;
    status?: string;
    merchant?: string;
    min_score?: number;
  }): Promise<Transaction[]> {
    const query = new URLSearchParams();
    if (params.customer_name) query.append('customer_name', params.customer_name);
    if (params.status) query.append('status', params.status);
    if (params.merchant) query.append('merchant', params.merchant);
    if (params.min_score) query.append('min_score', String(params.min_score));
    
    const response = await apiClient.get<Transaction[]>(`/transactions/search?${query.toString()}`);
    return response.data;
  },

  async getTransaction(id: string): Promise<Transaction> {
    const response = await apiClient.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  async createTransaction(txn: any): Promise<Transaction> {
    const response = await apiClient.post<Transaction>('/transactions', txn);
    return response.data;
  },

  // Investigations
  async getInvestigations(): Promise<Investigation[]> {
    const response = await apiClient.get<Investigation[]>('/investigations');
    return response.data;
  },

  async getInvestigation(id: string): Promise<Investigation> {
    const response = await apiClient.get<Investigation>(`/investigations/${id}`);
    return response.data;
  },

  async updateInvestigation(id: string, payload: any): Promise<Investigation> {
    const response = await apiClient.put<Investigation>(`/investigations/${id}`, payload);
    return response.data;
  },

  // Analytics
  async getDashboardMetrics(): Promise<any> {
    const response = await apiClient.get<any>('/analytics/dashboard');
    return response.data;
  },

  async getMonthlyTrends(): Promise<any[]> {
    const response = await apiClient.get<any[]>('/analytics/monthly');
    return response.data;
  },

  async getHotspots(): Promise<FraudHotspot[]> {
    const response = await apiClient.get<FraudHotspot[]>('/analytics/hotspots');
    return response.data;
  },

  async getPatterns(): Promise<FraudPattern[]> {
    const response = await apiClient.get<FraudPattern[]>('/analytics/patterns');
    return response.data;
  },

  // Customers
  async getCustomers(): Promise<Customer[]> {
    const response = await apiClient.get<Customer[]>('/customers');
    return response.data;
  },

  async getCustomer(id: string): Promise<Customer> {
    const response = await apiClient.get<Customer>(`/customers/${id}`);
    return response.data;
  },

  async getCustomerDevices(id: string): Promise<DeviceFingerprint[]> {
    const response = await apiClient.get<DeviceFingerprint[]>(`/customers/${id}/devices`);
    return response.data;
  },

  // Audit Logs
  async getAuditLogs(): Promise<any[]> {
    const response = await apiClient.get<any[]>('/audit');
    return response.data;
  },

  // AI Copilot
  async chatCopilot(question: string): Promise<{ sender: string; text: string }> {
    const response = await apiClient.post<{ sender: string; text: string }>('/copilot/chat', { question });
    return response.data;
  },

  // Download links helpers
  getCSVDownloadURL(): string {
    return `${API_BASE_URL}/reports/csv`;
  },

  getExcelDownloadURL(): string {
    return `${API_BASE_URL}/reports/excel`;
  },

  getPDFDownloadURL(): string {
    return `${API_BASE_URL}/reports/pdf`;
  }
};
