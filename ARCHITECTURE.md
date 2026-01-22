# 🏗️ CIVITAS Architecture

## System Overview

CIVITAS is built with a **microservices-ready architecture** using Nest.js backend and Next.js frontend.

## Backend Architecture

### Core Modules

1. **User Module** (`modules/user/`)
   - User authentication and management
   - Experience and leveling system
   - User profiles

2. **City Module** (`modules/city/`)
   - City creation and management
   - City resources (money, energy, population)
   - Map data storage
   - City statistics

3. **Building Module** (`modules/building/`)
   - Building placement and management
   - Building types and configurations
   - Building upgrades
   - Grid-based placement system

4. **Economy Module** (`modules/economy/`)
   - Income/expense calculations
   - Tax system
   - Transaction history
   - Economic balance tracking

5. **Simulation Module** (`modules/simulation/`)
   - Tick-based game loop
   - Offline progression
   - Background job processing (BullMQ)
   - City state updates

6. **Multiplayer Module** (`modules/multiplayer/`)
   - Player-to-player trading
   - Global market system
   - Leaderboard
   - Trade matching

### Key Technologies

- **Nest.js**: Modular, scalable backend framework
- **TypeORM**: Database ORM with PostgreSQL
- **Redis**: Caching and session management
- **BullMQ**: Background job queue for simulation ticks
- **Socket.IO**: WebSocket for real-time updates

### Database Schema

```
User (1) ──< (N) City (1) ──< (N) Building
                │
                └──< (N) EconomyTransaction
                └──< (N) Trade (as fromCity/toCity)
                └──< (N) GlobalMarket
```

## Frontend Architecture

### Structure

```
frontend/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   │   └── game/         # Game-specific components
│   └── lib/              # Utilities and API clients
```

### Key Components

1. **GameCanvas**: Map rendering and building placement
2. **CityInfo**: City statistics display
3. **BuildingPanel**: Building selection and placement
4. **EconomyPanel**: Economic data visualization
5. **MultiplayerPanel**: Trading and market interface

### State Management

- **React Query**: Server state management
- **Zustand**: Client state (if needed)
- **Socket.IO Client**: Real-time updates

## Game Systems

### Simulation Engine

The simulation runs on a **tick-based system**:

1. **Tick Interval**: Configurable (default: 60 seconds)
2. **Tick Processing**:
   - Calculate income/expenses
   - Update resources
   - Process building effects
   - Update population
   - Calculate happiness

3. **Offline Progression**:
   - Calculates time since last tick
   - Processes multiple ticks (max 24 hours)
   - Updates city state

### Economy System

**Income Sources**:
- Building income (factories, markets, etc.)
- Tax income (based on population)

**Expenses**:
- Building maintenance
- City base maintenance
- Energy consumption

**Balance Calculation**:
```
Net Income = Total Income - Total Expenses
```

### Building System

**Building Types**:
- **House**: Increases population capacity
- **Factory**: Generates income, consumes energy
- **Power Plant**: Produces energy
- **Market**: Generates income, enables trading
- **Commercial**: Generates income
- **Industrial**: High income, high energy consumption

**Building Stats**:
- Cost scales with level (1.5x multiplier)
- Income/expense scale with level
- Energy consumption scales with level

### Multiplayer System

**Trading**:
- Direct player-to-player trades
- Resource types: Money, Energy, Population
- Trade offers with prices
- Accept/reject system

**Global Market**:
- Buy/sell orders
- Automatic order matching
- Price discovery
- Order fulfillment

**Leaderboard**:
- Score calculation: `population * 10 + money * 0.1 + happiness * 5`
- Top cities ranking
- Real-time updates

## Security & Anti-Cheat

1. **Server-Side Validation**: All game logic runs on server
2. **Resource Validation**: Checks before any transaction
3. **State Verification**: Server maintains authoritative state
4. **Rate Limiting**: Prevents abuse (can be added)

## Scalability Considerations

1. **Database Indexing**: Indexes on foreign keys and frequently queried fields
2. **Redis Caching**: Cache frequently accessed data
3. **Background Jobs**: Heavy processing in background workers
4. **WebSocket Rooms**: Efficient real-time updates per city
5. **Horizontal Scaling**: Stateless design allows multiple instances

## Future Enhancements

- Authentication system (JWT)
- Rate limiting
- API versioning
- GraphQL API option
- Microservices split (if needed)
- Docker containerization
- Kubernetes deployment
- Monitoring and logging (Prometheus, Grafana)
