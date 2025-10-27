import { projectId, publicAnonKey } from './supabase/info';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-fc5db405`;

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'cashier' | 'customer';
  phone?: string;
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  available: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  paymentMethod: string;
  paymentStatus: 'pending' | 'completed' | 'failed';
  status: 'placed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  createdAt: string;
  paidAt?: string;
}

export interface Analytics {
  totalSales: number;
  completedOrders: number;
  pendingPayments: number;
  totalOrders: number;
  mostOrdered: Array<{
    id: string;
    name: string;
    count: number;
    revenue: number;
  }>;
}

class ApiService {
  private getHeaders(token?: string) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token || publicAnonKey}`
    };
    return headers;
  }

  // Auth
  async signup(email: string, password: string, name: string, role: string, phone?: string) {
    const response = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password, name, role, phone })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Signup failed');
    return data;
  }

  async signin(email: string, password: string) {
    const response = await fetch(`${BASE_URL}/signin`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Sign in failed');
    return data;
  }

  async getUser(token: string): Promise<{ user: User }> {
    const response = await fetch(`${BASE_URL}/user`, {
      headers: this.getHeaders(token)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get user');
    return data;
  }

  async updateProfile(token: string, updates: Partial<User> & { password?: string }) {
    const response = await fetch(`${BASE_URL}/profile`, {
      method: 'PUT',
      headers: this.getHeaders(token),
      body: JSON.stringify(updates)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update profile');
    return data;
  }

  // Dishes
  async getDishes(): Promise<{ dishes: Dish[] }> {
    const response = await fetch(`${BASE_URL}/dishes`, {
      headers: this.getHeaders()
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get dishes');
    return data;
  }

  async addDish(token: string, dish: Omit<Dish, 'id' | 'createdAt' | 'available'>) {
    const response = await fetch(`${BASE_URL}/dishes`, {
      method: 'POST',
      headers: this.getHeaders(token),
      body: JSON.stringify(dish)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to add dish');
    return data;
  }

  async updateDish(token: string, dishId: string, updates: Partial<Dish>) {
    const response = await fetch(`${BASE_URL}/dishes/${dishId}`, {
      method: 'PUT',
      headers: this.getHeaders(token),
      body: JSON.stringify(updates)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update dish');
    return data;
  }

  async deleteDish(token: string, dishId: string) {
    const response = await fetch(`${BASE_URL}/dishes/${dishId}`, {
      method: 'DELETE',
      headers: this.getHeaders(token)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to delete dish');
    return data;
  }

  // Orders
  async getOrders(token: string): Promise<{ orders: Order[] }> {
    const response = await fetch(`${BASE_URL}/orders`, {
      headers: this.getHeaders(token)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get orders');
    return data;
  }

  async createOrder(token: string, items: OrderItem[], total: number, paymentMethod: string) {
    const response = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: this.getHeaders(token),
      body: JSON.stringify({ items, total, paymentMethod })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to create order');
    return data;
  }

  async updateOrder(token: string, orderId: string, updates: Partial<Order>) {
    const response = await fetch(`${BASE_URL}/orders/${orderId}`, {
      method: 'PUT',
      headers: this.getHeaders(token),
      body: JSON.stringify(updates)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to update order');
    return data;
  }

  // Analytics
  async getAnalytics(token: string): Promise<Analytics> {
    const response = await fetch(`${BASE_URL}/analytics`, {
      headers: this.getHeaders(token)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Failed to get analytics');
    return data;
  }

  // Payment
  async verifyPayment(token: string, orderId: string, paymentMethod: string) {
    const response = await fetch(`${BASE_URL}/payment/verify`, {
      method: 'POST',
      headers: this.getHeaders(token),
      body: JSON.stringify({ orderId, paymentMethod })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Payment verification failed');
    return data;
  }
}

export const api = new ApiService();
