# 🚀 CIVITAS Setup Guide

## Prerequisites

Before starting, make sure you have installed:

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **PostgreSQL** 14+ ([Download](https://www.postgresql.org/download/))
- **Redis** 6+ ([Download](https://redis.io/download))

## Installation Steps

### 1. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE civitas;
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_USERNAME=postgres
# DB_PASSWORD=your_password
# DB_DATABASE=civitas

# Run migrations (if using TypeORM synchronize, this is automatic in dev)
npm run start:dev
```

The backend will start on `http://localhost:3000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local if needed
# NEXT_PUBLIC_API_URL=http://localhost:3000
# NEXT_PUBLIC_WS_URL=http://localhost:3000

# Start development server
npm run dev
```

The frontend will start on `http://localhost:3001`

### 4. Redis Setup

Make sure Redis is running:

```bash
# On Windows (if installed via WSL or native)
redis-server

# On Linux/Mac
redis-server
```

## 🎮 How to Play

1. **Create a User**: Use the API or create directly in the database
2. **Create a City**: POST to `/cities?userId=YOUR_USER_ID`
3. **Build Buildings**: Click on building types and place them on the map
4. **Manage Economy**: Watch your income/expenses in the Economy panel
5. **Trade**: Use the Multiplayer panel to trade with other players

## 📡 API Endpoints

### Users
- `POST /users` - Create user
- `GET /users/:id` - Get user

### Cities
- `POST /cities?userId=:userId` - Create city
- `GET /cities/:id` - Get city
- `GET /cities/user/:userId` - Get user's cities

### Buildings
- `POST /buildings?cityId=:cityId` - Create building
- `GET /buildings/city/:cityId` - Get city buildings
- `POST /buildings/:id/upgrade` - Upgrade building
- `DELETE /buildings/:id` - Remove building

### Economy
- `GET /economy/city/:cityId/balance` - Get city balance
- `GET /economy/city/:cityId/transactions` - Get transactions

### Multiplayer
- `POST /multiplayer/trade` - Create trade
- `POST /multiplayer/trade/:id/accept` - Accept trade
- `GET /multiplayer/trade/city/:cityId` - Get trades
- `POST /multiplayer/market/order` - Create market order
- `GET /multiplayer/market/orders` - Get market orders
- `GET /multiplayer/leaderboard` - Get leaderboard

## 🔧 Development

### Backend Commands
```bash
npm run start:dev    # Development mode with hot reload
npm run build        # Build for production
npm run start:prod   # Production mode
npm run lint         # Lint code
```

### Frontend Commands
```bash
npm run dev          # Development server
npm run build        # Build for production
npm run start        # Production server
npm run lint         # Lint code
```

## 🐛 Troubleshooting

### Database Connection Issues
- Check PostgreSQL is running
- Verify credentials in `.env`
- Ensure database exists

### Redis Connection Issues
- Check Redis is running: `redis-cli ping`
- Verify Redis host/port in `.env`

### Port Already in Use
- Change `PORT` in backend `.env`
- Change port in frontend `package.json` scripts

## 📝 Notes

- Simulation ticks run every 60 seconds by default (configurable in `.env`)
- Offline progression is enabled by default
- WebSocket connections are used for real-time updates
- All game logic is server-side for anti-cheat protection
