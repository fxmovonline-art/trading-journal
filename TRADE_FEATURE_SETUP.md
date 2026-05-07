# Trading Journal - Add Trade Feature Setup Guide

## ✅ What's Been Done

### 1. **Prisma Schema Updated**
   - Added `Trade` model with fields:
     - `pair` (e.g., "XAU/USD")
     - `type` ("Buy" or "Sell")
     - `entryPrice` (required)
     - `exitPrice` (optional)
     - `quantity` (optional)
     - `profit` (optional)
     - `status` ("Open", "Closed", "Win", "Loss")
     - `notes` (optional)
   - Linked `Trade` to `User` model with cascade delete

### 2. **API Endpoint Created**
   - File: `app/api/trades/route.ts`
   - **POST** `/api/trades` - Creates a new trade
     - Required: `pair`, `type`, `entryPrice`, `userId`
     - Optional: `exitPrice`, `quantity`, `profit`, `status`, `notes`
   - **GET** `/api/trades?userId={userId}` - Fetches user's trades

### 3. **AddTradeModal Component Updated**
   - File: `components/Addtrade.tsx`
   - Added form state management
   - Form fields:
     - Pair (default: XAU/USD)
     - Type (Buy/Sell dropdown)
     - Entry Price (required)
     - Exit Price (optional)
     - Quantity (optional)
     - Notes (optional textarea)
   - Error handling and loading states
   - Submits to `/api/trades` API endpoint

### 4. **Dashboard Page Updated**
   - File: `app/dashboard/[username]/page.tsx`
   - Converted from server component to client component
   - Added modal state management (isModalOpen)
   - Added "Add Trade" button click handler
   - Fetches trades from API and displays them
   - Modal shows on same page (no navigation)
   - Updates total trades count in stats

## ⚡ Next Steps

### 1. **Set Up Environment Variables**
   Add to your `.env` file:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/trading_journal"
   ```

### 2. **Run Prisma Migration**
   ```bash
   npx prisma migrate dev --name add-trade-model
   ```

### 3. **Install Dependencies**
   Make sure you have `@prisma/client` installed:
   ```bash
   npm install @prisma/client prisma
   ```

### 4. **Update Login/Auth Flow**
   When user logs in, store their `userId` in localStorage:
   ```typescript
   localStorage.setItem('userId', userId.toString());
   ```
   This is used by the dashboard to link trades to the user.

### 5. **Update Navbar Component** (if needed)
   Make sure `Navbar` component accepts the `username` prop correctly:
   ```typescript
   interface NavbarProps {
     username: string;
   }
   ```

### 6. **Sync with Prisma Studio**
   To view/manage trades in Prisma Studio:
   ```bash
   npx prisma studio
   ```
   This will open a GUI where you can browse the User and Trade tables.

## 🗂️ File Structure
```
trading-journal/
├── app/
│   ├── api/
│   │   └── trades/
│   │       └── route.ts (NEW)
│   └── dashboard/
│       └── [username]/
│           └── page.tsx (UPDATED)
├── components/
│   └── Addtrade.tsx (UPDATED)
├── prisma/
│   └── schema.prisma (UPDATED)
└── prisma.config.ts
```

## 🔄 How It Works

1. **User clicks "Add Trade" button** → Modal opens on the same page
2. **User fills out the form** → All fields are validated client-side
3. **User clicks "Save Trade"** → Form submits to `/api/trades` POST endpoint
4. **API saves to database** → Trade is stored in PostgreSQL
5. **Modal closes** → Dashboard fetches updated trades from API
6. **Trades display in table** → Shows all user's trades with details

## 🛠️ Troubleshooting

### "userId is null" or Modal doesn't appear
- Make sure your login flow stores `userId` in localStorage
- Check browser console for errors

### "DATABASE_URL is not set"
- Add `DATABASE_URL` to your `.env` file
- Restart your development server after setting env var

### "Trade not saving to database"
- Check API response for errors in browser Network tab
- Run `npx prisma migrate status` to verify migrations
- Check database connection with `npx prisma db execute --stdin`

### Trades not loading
- Check if userId is being retrieved correctly
- Verify API endpoint is working: `GET /api/trades?userId=1`

## 📝 Optional Enhancements

- Add edit trade functionality
- Add delete trade functionality
- Add trade analytics/charts
- Add filters (by pair, date, status)
- Add export to CSV
- Add profit/loss calculation
- Add stop loss and take profit fields
