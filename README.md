# 🎮 CIVITAS — Online City & Economy Simulation

Professional web-based city building and economy simulation game with multiplayer features.

## 🧠 Game Concept

Players become city mayors who:
- Build and manage cities
- Control economy and resources
- Trade with other players
- Experience real-time growth (including offline progression)

This is a **system design game**, not a reflex-based game.

## 🏗️ Tech Stack

### Backend
- **Nest.js** - Core framework
- **PostgreSQL** - Primary database
- **Redis** - Caching and state management
- **BullMQ** - Background job processing
- **WebSocket** - Real-time events

### Frontend
- **Next.js** - React framework
- **React** - UI library
- **PixiJS** - Canvas rendering for game map
- **Tailwind CSS** - Styling

## 🧩 Core Systems

### 🏙️ City System
- Grid-based map
- Building placement
- Zoning (residential, industrial, commercial)

### 🏗️ Building Types
- **House** → Population growth
- **Factory** → Income generation
- **Power Plant** → Energy production
- **Market** → Trading hub

### 💰 Economy System
- Income/Expense tracking
- Tax system
- Supply & Demand mechanics
- Inflation & balance management

### ⏱️ Time-based Simulation
- Tick system (every X minutes)
- Offline progression
- Event scheduler

### 🤝 Multiplayer Features
- Player-to-player trading
- Global market
- Leaderboard
- Alliances/City pacts

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+

### Installation

1. Clone the repository
2. Install dependencies:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. Set up environment variables (see `.env.example` files)

4. Run database migrations:
```bash
cd backend
npm run migration:run
```

5. Start services:
```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

## 📁 Project Structure

```
.
├── backend/          # Nest.js backend
│   ├── src/
│   │   ├── modules/
│   │   │   ├── user/
│   │   │   ├── city/
│   │   │   ├── building/
│   │   │   ├── economy/
│   │   │   ├── simulation/
│   │   │   └── multiplayer/
│   │   ├── common/
│   │   └── config/
│   └── ...
├── frontend/        # Next.js frontend
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── game/
│   │   └── hooks/
│   └── ...
└── README.md
```

## 🎯 Development Phases

- ✅ Phase 1: Core simulation engine
- ✅ Phase 2: UI + Map rendering
- ✅ Phase 3: Economy system
- ✅ Phase 4: Multiplayer features
- ✅ Phase 5: Polish & optimization

## 📝 License

MIT
