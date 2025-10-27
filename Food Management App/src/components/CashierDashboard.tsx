import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, Order } from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Clock, CheckCircle, XCircle, DollarSign, Printer } from 'lucide-react';

export function CashierDashboard() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadOrders();
    // Poll for new orders every 10 seconds
    const interval = setInterval(loadOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadOrders = async () => {
    if (!token) return;
    try {
      const data = await api.getOrders(token);
      setOrders(data.orders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    if (!token) return;
    try {
      await api.updateOrder(token, orderId, { status });
      loadOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const confirmPayment = async (orderId: string, paymentMethod: string) => {
    if (!token) return;
    try {
      await api.verifyPayment(token, orderId, paymentMethod);
      await api.updateOrder(token, orderId, { paymentStatus: 'completed' });
      loadOrders();
    } catch (error) {
      console.error('Failed to confirm payment:', error);
    }
  };

  const printBill = (order: Order) => {
    const printWindow = window.open('', '', 'width=300,height=600');
    if (!printWindow) return;

    const billContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bill - ${order.id}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { font-size: 18px; margin-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
          .total { font-size: 18px; font-weight: bold; margin-top: 20px; }
          .header { text-align: center; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Apple A Day</h1>
          <p>Eating Joint</p>
          <p>Order #${order.id.split('-')[1]}</p>
          <p>${new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <p><strong>Customer:</strong> ${order.userName}</p>
        <p><strong>Email:</strong> ${order.userEmail}</p>
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total">
          Total: $${order.total.toFixed(2)}
        </div>
        <p style="margin-top: 30px; text-align: center;">Thank you for your order!</p>
      </body>
      </html>
    `;

    printWindow.document.write(billContent);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const getStatusBadge = (status: Order['status']) => {
    const variants: { [key: string]: any } = {
      placed: 'default',
      preparing: 'default',
      ready: 'default',
      completed: 'default',
      cancelled: 'destructive'
    };
    return <Badge variant={variants[status] || 'default'}>{status.toUpperCase()}</Badge>;
  };

  const getPaymentBadge = (status: Order['paymentStatus']) => {
    return (
      <Badge variant={status === 'completed' ? 'default' : status === 'failed' ? 'destructive' : 'outline'}>
        {status.toUpperCase()}
      </Badge>
    );
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'pending') return order.paymentStatus === 'pending';
    if (filter === 'paid') return order.paymentStatus === 'completed';
    return order.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2>Order Management</h2>
          <p className="text-muted-foreground">View and process customer orders</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter orders" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending Payment</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="placed">Placed</SelectItem>
            <SelectItem value="preparing">Preparing</SelectItem>
            <SelectItem value="ready">Ready</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Order Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Total Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{orders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Pending Payment</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {orders.filter(o => o.paymentStatus === 'pending').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Preparing</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {orders.filter(o => o.status === 'preparing').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">
              {orders.filter(o => o.status === 'completed').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Order #{order.id.split('-')[1]}
                    {getStatusBadge(order.status)}
                    {getPaymentBadge(order.paymentStatus)}
                  </CardTitle>
                  <CardDescription>
                    {order.userName} • {order.userEmail}
                  </CardDescription>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl text-primary">${order.total.toFixed(2)}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Order Items */}
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h4 className="mb-3">Order Items</h4>
                  <div className="space-y-2">
                    {order.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span>{item.quantity}x {item.name}</span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {order.status === 'placed' && (
                    <Button
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      variant="outline"
                      size="sm"
                    >
                      Start Preparing
                    </Button>
                  )}
                  {order.status === 'preparing' && (
                    <Button
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      variant="outline"
                      size="sm"
                    >
                      Mark as Ready
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <Button
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      variant="outline"
                      size="sm"
                    >
                      Complete Order
                    </Button>
                  )}
                  {order.paymentStatus === 'pending' && (
                    <Button
                      onClick={() => confirmPayment(order.id, order.paymentMethod || 'cash')}
                      variant="default"
                      size="sm"
                    >
                      <DollarSign className="w-4 h-4 mr-1" />
                      Confirm Payment
                    </Button>
                  )}
                  <Button
                    onClick={() => printBill(order)}
                    variant="outline"
                    size="sm"
                  >
                    <Printer className="w-4 h-4 mr-1" />
                    Print Bill
                  </Button>
                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                    <Button
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      variant="outline"
                      size="sm"
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredOrders.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No orders found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
