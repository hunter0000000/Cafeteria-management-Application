import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../utils/api';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { CheckCircle, Loader2 } from 'lucide-react';

interface InitialSetupProps {
  onComplete: () => void;
}

export function InitialSetup({ onComplete }: InitialSetupProps) {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const sampleDishes = [
    {
      name: 'Classic Breakfast Combo',
      description: 'Scrambled eggs, bacon, toast, and hash browns with orange juice',
      price: 12.99,
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800'
    },
    {
      name: 'Pancake Stack',
      description: 'Fluffy pancakes with maple syrup, butter, and fresh berries',
      price: 9.99,
      category: 'Breakfast',
      image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800'
    },
    {
      name: 'Grilled Chicken Sandwich',
      description: 'Grilled chicken breast with lettuce, tomato, and special sauce',
      price: 14.99,
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800'
    },
    {
      name: 'Caesar Salad',
      description: 'Fresh romaine lettuce, parmesan, croutons, and Caesar dressing',
      price: 11.99,
      category: 'Lunch',
      image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=800'
    },
    {
      name: 'Margherita Pizza',
      description: 'Classic pizza with fresh mozzarella, tomatoes, and basil',
      price: 16.99,
      category: 'Dinner',
      image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800'
    },
    {
      name: 'Grilled Salmon',
      description: 'Atlantic salmon with lemon butter sauce and vegetables',
      price: 22.99,
      category: 'Dinner',
      image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800'
    },
    {
      name: 'French Fries',
      description: 'Crispy golden fries with ketchup',
      price: 4.99,
      category: 'Snacks',
      image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800'
    },
    {
      name: 'Nachos Supreme',
      description: 'Tortilla chips with cheese, jalapeños, sour cream, and guacamole',
      price: 8.99,
      category: 'Snacks',
      image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=800'
    },
    {
      name: 'Fresh Orange Juice',
      description: 'Freshly squeezed orange juice',
      price: 4.99,
      category: 'Beverages',
      image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=800'
    },
    {
      name: 'Iced Coffee',
      description: 'Cold brew coffee with ice',
      price: 5.99,
      category: 'Beverages',
      image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=800'
    },
    {
      name: 'Chocolate Brownie',
      description: 'Warm chocolate brownie with vanilla ice cream',
      price: 6.99,
      category: 'Desserts',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800'
    },
    {
      name: 'New York Cheesecake',
      description: 'Classic cheesecake with berry compote',
      price: 7.99,
      category: 'Desserts',
      image: 'https://images.unsplash.com/photo-1533134242092-d0c66c3c3a71?w=800'
    }
  ];

  const handleSetup = async () => {
    if (!token) return;
    setLoading(true);

    try {
      for (const dish of sampleDishes) {
        await api.addDish(token, dish);
      }
      setSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 1500);
    } catch (error) {
      console.error('Failed to setup dishes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <Card>
        <CardHeader>
          <CardTitle>Welcome to Apple A Day! 🍎</CardTitle>
          <CardDescription>
            Get started by adding sample dishes to your menu
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            Would you like to add 12 sample dishes to your menu? This will help you get started quickly
            and see how the system works. You can always edit or remove them later.
          </p>

          <div className="bg-secondary/30 rounded-lg p-4">
            <h4 className="mb-2">Sample Menu Includes:</h4>
            <ul className="grid grid-cols-2 gap-2 text-sm">
              <li>✓ 2 Breakfast items</li>
              <li>✓ 2 Lunch items</li>
              <li>✓ 2 Dinner items</li>
              <li>✓ 2 Snacks</li>
              <li>✓ 2 Beverages</li>
              <li>✓ 2 Desserts</li>
            </ul>
          </div>

          {success ? (
            <div className="bg-primary/10 text-primary px-4 py-3 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span>Menu setup complete! Redirecting...</span>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button onClick={handleSetup} disabled={loading} className="flex-1">
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Setting up menu...
                  </>
                ) : (
                  'Add Sample Dishes'
                )}
              </Button>
              <Button variant="outline" onClick={onComplete}>
                Skip
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
