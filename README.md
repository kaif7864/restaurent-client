# 🍽️ Savory Client — Modern Restaurant Operating System

Savory is an all-in-one, enterprise-grade Restaurant Operating System (ROS) built for high-efficiency restaurant workflows, Point of Sale (POS) operations, Kitchen Display System (KDS), Manager Analytics, and Guest Self-Ordering via QR Code.

---

## 🚀 Key Modules & Features

### 🛒 1. Point of Sale (POS)
- **Interactive Floor Plan**: Real-time table selection, status indicators (Available, Occupied, Reserved, Billed).
- **Fast Order Builder**: Category-based menu navigation, instant item search, quantity toggles, and modifier customization.
- **Checkout & Billing**: Instant receipt calculation (Subtotal, GST Tax, Discounts), Cash & Cashfree Payment Gateway integration, Bill Printing modal.
- **Live Order Status Tracker**: Monitor active kitchen progress directly from the POS interface.

### 🍳 2. Kitchen Display System (KDS)
- **Real-Time Order Ticket Grid**: Orders update instantly via WebSockets without page refreshes.
- **Order Progression Pipeline**: Pending Approval ➔ Preparing ➔ Ready to Serve ➔ Served.
- **Chef Notes & Shift Reminders**: Kitchen staff can record and view internal shift notes and priority alerts.
- **Kitchen Inventory Tracker**: Low-stock alerts and ingredient quantity monitoring.

### 📊 3. Manager Dashboard & Analytics
- **Financial Metrics**: Real-time Gross Revenue, Net Sales, Total Orders, Paid vs Voided counts.
- **Transactions History**: Filterable payment log with UTR search, split payment breakdown, double-payment resolution modal, and **Export CSV**.
- **Order History**: Comprehensive order log with search, date filters, status chips, and **Export CSV**.
- **Restaurant Settings**: Configure restaurant details, currency, default tax rates, and receipt footers.

### 📱 4. Guest QR Code Ordering
- **Mobile-Responsive Self-Ordering**: Guests scan table QR code to view live menu, filter Veg/Non-Veg, and build cart.
- **Active Order Status View**: Live status tracking with progress timeline, rejected item feedback badges with reasons, and itemized bill preview.
- **Staff Interaction Actions**: Instant "Call Waiter" and "Request Bill" actions with cooldown timers.

---

## 🎨 Design System & UI Architecture

Savory follows strict design system rules:
- **Centralized Design Tokens**: All colors, surface shades, borders, and status colors live in `tailwind.config.ts` using semantic tokens (`brand-primary`, `surface-card`, `content-primary`, `status-success`).
- **Skeleton Loading Everywhere**: Zero plain text "Loading..." or empty flashes. All asynchronous data fetching features smooth pulse animated skeletons (`animate-pulse`).
- **Micro-Animations & Glassmorphism**: High-contrast, sleek modern dark/light mode surface styling.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Desktop Application**: Electron
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching & Caching**: TanStack Query (React Query v5)
- **Real-Time Websockets**: Socket.io-client
- **Icons**: Lucide React

---

## 📦 Installation & Setup

1. **Clone the repository**:
   ```bash
   cd savory-client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:4000/api/v1
   VITE_SOCKET_URL=http://localhost:4000
   ```

4. **Run Development Server**:
   ```bash
   # Start Web App (Vite)
   npm run dev
   
   # Start Desktop App (Electron)
   npm run electron:dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 📄 License

Internal Enterprise Application — All Rights Reserved.
