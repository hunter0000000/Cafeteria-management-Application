# Apple A Day - Food Management Application

A modern, full-featured food management application for restaurants and eating joints with role-based access control, order management, and integrated payment processing.

## 🚀 Features

### Three User Roles

1. **Admin** 🔑
   - Add, edit, and remove menu items
   - View comprehensive sales analytics
   - Monitor most-ordered dishes
   - Track pending payments and revenue
   - Manage complete menu catalog

2. **Cashier** 💳
   - View all customer orders in real-time
   - Update order status (Placed → Preparing → Ready → Completed)
   - Process and confirm payments
   - Print bills and receipts
   - Track order fulfillment

3. **Customer** 🍽️
   - Browse menu by category (Breakfast, Lunch, Dinner, Snacks, Beverages, Desserts)
   - Add items to cart with quantity controls
   - Place orders with integrated payment
   - Track order status in real-time
   - View order history

### Core Functionality

- **Menu Management**: Categorized dishes with images, descriptions, and pricing
- **Order System**: Real-time order tracking from placement to completion
- **Payment Integration**: Multiple payment methods including:
  - Credit/Debit Cards
  - UPI
  - PhonePe
  - Google Pay
  - Paytm
  - Mobikwik
- **User Profiles**: Update personal information and passwords
- **Analytics Dashboard**: Sales tracking, revenue monitoring, and popular items
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop

## 🎨 Design

- Clean, modern UI with Apple-inspired aesthetics
- Minimal color palette: White, Light Grey, and Green (#34C759)
- Smooth animations and transitions
- Mobile-first responsive design
- Intuitive navigation and user experience

## 🛠️ Technology Stack

**Frontend:**
- React with TypeScript
- Tailwind CSS for styling
- Shadcn/ui component library
- Lucide React icons
- Context API for state management

**Backend:**
- Supabase Edge Functions (Hono web server)
- Supabase Authentication
- Key-Value store for data persistence
- RESTful API architecture

## 📱 Getting Started

### Default Admin Account
When you first run the application, you'll need to create an admin account:

1. Click on the **Admin** tab on the login page
2. Click "Don't have an account? Sign up"
3. Fill in your details and select **Admin** role
4. Sign up and log in

### Initial Setup
After logging in as admin for the first time:

1. You'll see an **Initial Setup** wizard
2. Click "Add Sample Dishes" to populate your menu with 12 sample items
3. Or click "Skip" to add dishes manually

### Creating Additional Accounts

**For Cashiers:**
1. Register with the **Cashier** role
2. Sign in to access the order management portal

**For Customers:**
1. Register with the **Customer** role
2. Sign in to browse menu and place orders

## 📋 User Guides

### Admin Guide
1. **Add New Dishes**: Click "Add Dish" button, fill in details, and submit
2. **Edit Dishes**: Click "Edit" on any dish card to modify
3. **Delete Dishes**: Click "Delete" to remove items from menu
4. **View Analytics**: Dashboard shows total sales, orders, and trending items

### Cashier Guide
1. **View Orders**: All orders appear in chronological order
2. **Update Status**: Use action buttons to move orders through workflow
3. **Confirm Payment**: Click "Confirm Payment" for pending transactions
4. **Print Bills**: Click "Print Bill" to generate receipt

### Customer Guide
1. **Browse Menu**: Navigate categories or view all items
2. **Add to Cart**: Click "Add to Cart" and adjust quantities
3. **Checkout**: Go to Cart tab, review items, proceed to payment
4. **Select Payment**: Choose payment method and complete transaction
5. **Track Orders**: View order status in "My Orders" tab

## 🔐 Security Notes

⚠️ **Important**: This application is designed for prototyping and development purposes. For production use:

- Implement proper security audits
- Add HTTPS/SSL certificates
- Implement rate limiting
- Add comprehensive error handling
- Set up proper email verification
- Implement PCI compliance for payment processing
- Use environment variables for sensitive data

## 🌐 Deployment Ready

The application is designed to be:
- **Web-based**: Accessible via any modern browser
- **PWA-compatible**: Can be installed on mobile devices
- **Responsive**: Works on all screen sizes
- **Cross-platform**: Runs on iOS, Android, and desktop

## 📞 Support

For issues or questions about the application:
1. Check the in-app user guides
2. Review the dashboard analytics for insights
3. Ensure all user roles are properly configured

## 🎯 Future Enhancements

Potential features for production deployment:
- Real-time push notifications
- Email confirmations
- SMS alerts for order updates
- Inventory management
- Multi-location support
- Advanced reporting and analytics
- Customer loyalty programs
- Table reservation system

---

**Apple A Day** - Professional Food Management System
© 2025 All rights reserved.
