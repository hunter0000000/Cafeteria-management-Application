import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to verify user
async function getUser(accessToken: string | null) {
  if (!accessToken) return null;
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) return null;
  return user;
}

// ===== AUTH ROUTES =====

// Sign up
app.post('/make-server-fc5db405/signup', async (c) => {
  try {
    const { email, password, name, role, phone } = await c.req.json();
    
    // Validate role
    if (!['admin', 'cashier', 'customer'].includes(role)) {
      return c.json({ error: 'Invalid role. Must be admin, cashier, or customer.' }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email since email server isn't configured
      user_metadata: { name, role, phone }
    });

    if (error) {
      console.error('Sign up error:', error);
      return c.json({ error: `Sign up failed: ${error.message}` }, 400);
    }

    // Store additional user data in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      role,
      phone,
      createdAt: new Date().toISOString()
    });

    return c.json({ 
      message: 'User created successfully',
      user: { id: data.user.id, email, name, role, phone }
    });
  } catch (error) {
    console.error('Sign up error:', error);
    return c.json({ error: `Sign up failed: ${error}` }, 500);
  }
});

// Sign in
app.post('/make-server-fc5db405/signin', async (c) => {
  try {
    const { email, password } = await c.req.json();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      console.error('Sign in error:', error);
      return c.json({ error: `Sign in failed: ${error.message}` }, 400);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({
      accessToken: data.session.access_token,
      user: userData || {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || '',
        role: data.user.user_metadata?.role || 'customer',
        phone: data.user.user_metadata?.phone || ''
      }
    });
  } catch (error) {
    console.error('Sign in error:', error);
    return c.json({ error: `Sign in failed: ${error}` }, 500);
  }
});

// Get current user
app.get('/make-server-fc5db405/user', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    return c.json({ 
      user: userData || {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || '',
        role: user.user_metadata?.role || 'customer',
        phone: user.user_metadata?.phone || ''
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    return c.json({ error: `Failed to get user: ${error}` }, 500);
  }
});

// Update profile
app.put('/make-server-fc5db405/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { name, phone, password } = await c.req.json();
    
    // Update user metadata
    const updates: any = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;

    if (Object.keys(updates).length > 0) {
      await supabase.auth.admin.updateUserById(user.id, {
        user_metadata: { ...user.user_metadata, ...updates }
      });
    }

    // Update password if provided
    if (password) {
      await supabase.auth.admin.updateUserById(user.id, { password });
    }

    // Update KV store
    const userData = await kv.get(`user:${user.id}`) || {};
    await kv.set(`user:${user.id}`, {
      ...userData,
      ...updates,
      id: user.id
    });

    const updatedUser = await kv.get(`user:${user.id}`);
    return c.json({ user: updatedUser });
  } catch (error) {
    console.error('Update profile error:', error);
    return c.json({ error: `Failed to update profile: ${error}` }, 500);
  }
});

// ===== DISH ROUTES =====

// Get all dishes
app.get('/make-server-fc5db405/dishes', async (c) => {
  try {
    const dishes = await kv.getByPrefix('dish:');
    return c.json({ dishes: dishes || [] });
  } catch (error) {
    console.error('Get dishes error:', error);
    return c.json({ error: `Failed to get dishes: ${error}` }, 500);
  }
});

// Add dish (Admin only)
app.post('/make-server-fc5db405/dishes', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Only admins can add dishes' }, 403);
    }

    const { name, description, price, category, image } = await c.req.json();
    
    if (!name || !price || !category) {
      return c.json({ error: 'Name, price, and category are required' }, 400);
    }

    const dishId = `dish:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const dish = {
      id: dishId,
      name,
      description: description || '',
      price: parseFloat(price),
      category,
      image: image || '',
      available: true,
      createdAt: new Date().toISOString()
    };

    await kv.set(dishId, dish);
    return c.json({ dish });
  } catch (error) {
    console.error('Add dish error:', error);
    return c.json({ error: `Failed to add dish: ${error}` }, 500);
  }
});

// Update dish (Admin only)
app.put('/make-server-fc5db405/dishes/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Only admins can update dishes' }, 403);
    }

    const dishId = c.req.param('id');
    const existingDish = await kv.get(dishId);

    if (!existingDish) {
      return c.json({ error: 'Dish not found' }, 404);
    }

    const updates = await c.req.json();
    const updatedDish = {
      ...existingDish,
      ...updates,
      id: dishId,
      updatedAt: new Date().toISOString()
    };

    await kv.set(dishId, updatedDish);
    return c.json({ dish: updatedDish });
  } catch (error) {
    console.error('Update dish error:', error);
    return c.json({ error: `Failed to update dish: ${error}` }, 500);
  }
});

// Delete dish (Admin only)
app.delete('/make-server-fc5db405/dishes/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Only admins can delete dishes' }, 403);
    }

    const dishId = c.req.param('id');
    await kv.del(dishId);
    return c.json({ message: 'Dish deleted successfully' });
  } catch (error) {
    console.error('Delete dish error:', error);
    return c.json({ error: `Failed to delete dish: ${error}` }, 500);
  }
});

// ===== ORDER ROUTES =====

// Get orders
app.get('/make-server-fc5db405/orders', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    const allOrders = await kv.getByPrefix('order:');

    let orders = allOrders || [];

    // Filter based on role
    if (userData?.role === 'customer') {
      orders = orders.filter(order => order.userId === user.id);
    }
    // Admin and cashier can see all orders

    // Sort by date, newest first
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return c.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    return c.json({ error: `Failed to get orders: ${error}` }, 500);
  }
});

// Create order
app.post('/make-server-fc5db405/orders', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { items, total, paymentMethod } = await c.req.json();

    if (!items || items.length === 0) {
      return c.json({ error: 'Order must contain at least one item' }, 400);
    }

    const orderId = `order:${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userData = await kv.get(`user:${user.id}`);
    
    const order = {
      id: orderId,
      userId: user.id,
      userName: userData?.name || 'Customer',
      userEmail: userData?.email || user.email,
      items,
      total: parseFloat(total),
      paymentMethod: paymentMethod || 'pending',
      paymentStatus: 'pending',
      status: 'placed',
      createdAt: new Date().toISOString()
    };

    await kv.set(orderId, order);
    return c.json({ order });
  } catch (error) {
    console.error('Create order error:', error);
    return c.json({ error: `Failed to create order: ${error}` }, 500);
  }
});

// Update order status
app.put('/make-server-fc5db405/orders/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role === 'customer') {
      return c.json({ error: 'Customers cannot update orders' }, 403);
    }

    const orderId = c.req.param('id');
    const existingOrder = await kv.get(orderId);

    if (!existingOrder) {
      return c.json({ error: 'Order not found' }, 404);
    }

    const updates = await c.req.json();
    const updatedOrder = {
      ...existingOrder,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await kv.set(orderId, updatedOrder);
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.error('Update order error:', error);
    return c.json({ error: `Failed to update order: ${error}` }, 500);
  }
});

// ===== ANALYTICS ROUTES =====

// Get sales analytics (Admin only)
app.get('/make-server-fc5db405/analytics', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    if (userData?.role !== 'admin') {
      return c.json({ error: 'Only admins can view analytics' }, 403);
    }

    const orders = await kv.getByPrefix('order:');
    
    let totalSales = 0;
    let completedOrders = 0;
    let pendingPayments = 0;
    const dishSales: { [key: string]: { name: string; count: number; revenue: number } } = {};

    orders?.forEach(order => {
      if (order.paymentStatus === 'completed') {
        totalSales += order.total;
        completedOrders++;
      } else {
        pendingPayments += order.total;
      }

      order.items?.forEach((item: any) => {
        if (!dishSales[item.id]) {
          dishSales[item.id] = { name: item.name, count: 0, revenue: 0 };
        }
        dishSales[item.id].count += item.quantity;
        dishSales[item.id].revenue += item.price * item.quantity;
      });
    });

    const mostOrdered = Object.entries(dishSales)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([id, data]) => ({ id, ...data }));

    return c.json({
      totalSales,
      completedOrders,
      pendingPayments,
      totalOrders: orders?.length || 0,
      mostOrdered
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    return c.json({ error: `Failed to get analytics: ${error}` }, 500);
  }
});

// ===== PAYMENT ROUTES =====

// Note: This is a mock payment endpoint. In production, integrate with Razorpay/Cashfree
app.post('/make-server-fc5db405/payment/verify', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const user = await getUser(accessToken);

    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { orderId, paymentMethod } = await c.req.json();

    const order = await kv.get(orderId);
    if (!order) {
      return c.json({ error: 'Order not found' }, 404);
    }

    // Update order with payment confirmation
    const updatedOrder = {
      ...order,
      paymentStatus: 'completed',
      paymentMethod,
      paidAt: new Date().toISOString()
    };

    await kv.set(orderId, updatedOrder);

    return c.json({ 
      success: true,
      message: 'Payment verified successfully',
      order: updatedOrder
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return c.json({ error: `Payment verification failed: ${error}` }, 500);
  }
});

Deno.serve(app.fetch);
