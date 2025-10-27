import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/LoginPage';
import { AdminDashboard } from './components/AdminDashboard';
import { CashierDashboard } from './components/CashierDashboard';
import { CustomerDashboard } from './components/CustomerDashboard';
import { ProfilePage } from './components/ProfilePage';
import { Button } from './components/ui/button';
import { Apple, LayoutDashboard, User, LogOut, Menu, X } from 'lucide-react';
import { Toaster } from 'sonner@2.0.3';
import './styles/globals.css';

function AppContent() {
  const { user, signout } = useAuth();
  const [currentView, setCurrentView] = useState<'dashboard' | 'profile'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) {
    return <LoginPage onLogin={() => setCurrentView('dashboard')} />;
  }

  const getDashboard = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'cashier':
        return <CashierDashboard />;
      case 'customer':
        return <CustomerDashboard />;
      default:
        return <CustomerDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-xl">
                <Apple className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-xl">Apple A Day</h1>
                <p className="text-xs text-muted-foreground">Eating Joint</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              <Button
                variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('dashboard')}
                className="gap-2"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Button>
              <Button
                variant={currentView === 'profile' ? 'default' : 'ghost'}
                onClick={() => setCurrentView('profile')}
                className="gap-2"
              >
                <User className="w-4 h-4" />
                Profile
              </Button>
              <div className="ml-4 pl-4 border-l border-border">
                <Button variant="outline" onClick={signout} className="gap-2">
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </div>
            </nav>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-secondary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border">
              <nav className="flex flex-col gap-2">
                <Button
                  variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                  onClick={() => {
                    setCurrentView('dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="gap-2 justify-start"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
                <Button
                  variant={currentView === 'profile' ? 'default' : 'ghost'}
                  onClick={() => {
                    setCurrentView('profile');
                    setMobileMenuOpen(false);
                  }}
                  className="gap-2 justify-start"
                >
                  <User className="w-4 h-4" />
                  Profile
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    signout();
                    setMobileMenuOpen(false);
                  }}
                  className="gap-2 justify-start"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </Button>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* User Info Bar */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 bg-primary text-white rounded-full text-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm">{user.name}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user.role} Account
                </p>
              </div>
            </div>
            <div className="hidden sm:block">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-primary/10 text-primary">
                {user.role === 'admin' && '🔑 Admin Access'}
                {user.role === 'cashier' && '💳 Cashier Portal'}
                {user.role === 'customer' && '🍽️ Customer Portal'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'dashboard' && getDashboard()}
        {currentView === 'profile' && <ProfilePage />}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-border bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
                <Apple className="w-5 h-5 text-white" />
              </div>
              <span>Apple A Day</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              Professional Food Management System
            </p>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Apple A Day Eating Joint. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster position="top-right" richColors />
    </AuthProvider>
  );
}
