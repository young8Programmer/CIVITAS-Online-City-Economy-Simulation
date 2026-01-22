# ⚡ Quick Start Guide

## 🚀 Fast Setup (5 minutes)

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend  
cd ../frontend
npm install
```

### 2. Setup Database & Redis

**PostgreSQL:**
```sql
CREATE DATABASE civitas;
```

**Redis:**
```bash
# Make sure Redis is running
redis-server
```

### 3. Configure Environment

**Backend** (`backend/.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=civitas

REDIS_HOST=localhost
REDIS_PORT=6379
```

**Frontend** (`frontend/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_WS_URL=http://localhost:3000
```

### 4. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Create Your First City

**Option A: Using API**
```bash
# Create user
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"username":"mayor1","email":"mayor@city.com","password":"password123"}'

# Create city (replace USER_ID)
curl -X POST "http://localhost:3000/cities?userId=USER_ID" \
  -H "Content-Type: application/json" \
  -d '{"name":"My City","width":20,"height":20}'
```

**Option B: Direct Database**
```sql
INSERT INTO users (id, username, email, password, level) 
VALUES (gen_random_uuid(), 'mayor1', 'mayor@city.com', '$2b$10$...', 1);

-- Then use the user ID to create city via API
```

### 6. Play!

1. Open `http://localhost:3001`
2. Select your city
3. Click building types to place them
4. Watch your city grow!

## 🎮 Game Features

- ✅ **City Building**: Place houses, factories, power plants
- ✅ **Economy**: Manage income, expenses, taxes
- ✅ **Real-time Updates**: WebSocket for live city stats
- ✅ **Offline Progression**: City grows while you're away
- ✅ **Multiplayer Trading**: Trade resources with other players
- ✅ **Global Market**: Buy/sell orders
- ✅ **Leaderboard**: Compete with other cities

## 📚 Next Steps

- Read [SETUP.md](./SETUP.md) for detailed setup
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Check API endpoints in backend controllers
- Customize game settings in `.env` files

## 🐛 Troubleshooting

**Backend won't start:**
- Check PostgreSQL is running
- Verify database credentials
- Check Redis is running

**Frontend won't connect:**
- Verify backend is running on port 3000
- Check CORS settings in backend
- Verify WebSocket URL in frontend `.env.local`

**Buildings won't place:**
- Check city has enough money
- Verify position is within map bounds
- Check energy availability for energy-consuming buildings
