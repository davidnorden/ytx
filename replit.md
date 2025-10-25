# YouTuber Trading Exchange (YTX)

## Overview
YTX is a fantasy stock market platform where YouTubers are publicly traded assets. Users become talent investors, building portfolios of creators they believe will grow, competing on global leaderboards, and earning achievements for trading success.

## Core Features (MVP)

### User Management
- **Authentication**: Replit Auth integration with Google, GitHub, Apple, and email/password support
- **Starting Capital**: New users receive 10,000 Ubits (platform currency)
- **Daily Bonuses**: 100-500 Ubits daily based on login streak (up to 30 days)
- **Profile Management**: Track portfolio value, total assets, login streaks, and trade count

### YouTuber Trading
- **Dynamic Pricing**: Share prices based on subscriber count, view velocity, engagement ratio, and upload consistency
- **Real-time Data**: 24-hour price changes with historical sparkline charts
- **Search & Filter**: Browse YouTubers by category (Gaming, Tech, Education, etc.) and sort by popularity, price, or trending status
- **Buy/Sell Interface**: Intuitive trading modal with live cost calculation and Ubit validation

### Portfolio Management
- **Holdings Dashboard**: View all owned shares with current value and performance
- **Transaction History**: Complete log of all buy/sell activities
- **Portfolio Analytics**: Total value, 24hr change percentage, and asset distribution
- **Performance Tracking**: See gains/losses on individual holdings

### Social Features
- **Global Leaderboard**: Rankings by total portfolio value with 24hr change indicators
- **Achievement System**: Unlock badges for milestones (First Trade, Diamond Hands, Early Bird, etc.)
- **Rarity Tiers**: Common, Rare, Epic, and Legendary achievements
- **Progress Tracking**: View locked achievements with completion progress

## Tech Stack

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter for client-side navigation
- **UI Library**: Shadcn UI components with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **Charts**: Custom SVG sparklines and price history charts
- **Animations**: Framer Motion and canvas-confetti for celebrations

### Backend
- **Runtime**: Node.js with Express
- **Database**: PostgreSQL (Neon-backed)
- **ORM**: Drizzle ORM with TypeScript schemas
- **Authentication**: OpenID Connect via Replit Auth
- **Session Management**: express-session with PostgreSQL store
- **Type Safety**: Shared TypeScript types between frontend and backend

### Database Schema
- **users**: User accounts with Ubits balance, streaks, and trade counts
- **youtubers**: Tradeable creator assets with pricing and metrics
- **portfolio_holdings**: User share ownership with average purchase prices
- **transactions**: Complete buy/sell history
- **achievements**: Achievement definitions and unlock criteria
- **user_achievements**: Unlocked achievements per user
- **sessions**: Secure session storage for authentication

## Project Structure

```
client/
  src/
    components/       # Reusable UI components
      YouTuberCard.tsx
      PortfolioSummary.tsx
      TradeModal.tsx
      DailyBonusModal.tsx
    pages/           # Route components
      Landing.tsx
      Home.tsx
      Marketplace.tsx
      YouTuberDetail.tsx
      Leaderboard.tsx
      Achievements.tsx
    hooks/           # Custom React hooks
      useAuth.ts
    lib/             # Utilities
      queryClient.ts
      authUtils.ts
server/
  db.ts             # Database connection
  storage.ts        # Data access layer
  routes.ts         # API endpoints
  replitAuth.ts     # Authentication setup
  seed.ts           # Initial data seeding
  index.ts          # Server entry point
shared/
  schema.ts         # Shared TypeScript types and Drizzle schemas
```

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user (protected)
- `GET /api/login` - Initiate OIDC login flow
- `GET /api/callback` - OIDC callback handler
- `GET /api/logout` - End user session

### YouTubers
- `GET /api/youtubers` - List all tradeable YouTubers
- `GET /api/youtubers/:id` - Get YouTuber details
- `POST /api/youtubers/:id/trade` - Execute buy/sell trade

### Portfolio
- `GET /api/portfolio` - Get user's holdings with YouTuber data
- `GET /api/portfolio/:youtuberId` - Get specific holding

### Transactions
- `GET /api/transactions` - Get user's transaction history

### Social
- `GET /api/leaderboard` - Get ranked portfolio values
- `GET /api/achievements` - Get all achievements with unlock status
- `POST /api/daily-bonus/claim` - Claim daily Ubit bonus

## Design System

### Colors
- **Primary**: YouTube Red (#FF0000) for branding and CTAs
- **Success**: Neon Green (#00FF88) for gains and positive changes
- **Destructive**: Hot Pink (#FF006E) for losses and sell actions
- **Background**: Dark mode optimized (hsl(240 4% 8%))
- **Charts**: Multi-color palette for data visualization

### Typography
- **Primary Font**: Inter for body text and UI
- **Accent Font**: Space Grotesk for headings and branding
- **Monospace**: JetBrains Mono for prices and numbers (tabular-nums)

### Components
- All components use Shadcn UI with consistent spacing and styling
- Hover states use `hover-elevate` utility for subtle background changes
- Cards have rounded corners (8px) with subtle borders
- Buttons have proper size variants (default, sm, lg, icon)
- Loading states use shimmer skeleton components

## Key Features in Detail

### Dynamic Pricing Algorithm
YouTuber share prices are calculated using:
- Subscriber count (baseline value)
- Average views per video (engagement metric)
- Engagement ratio (likes + comments / views)
- Upload consistency (regular posting bonus)
- 24-hour price movement tracking

### Achievement System
Achievements are unlocked automatically based on user actions:
- **First Trade**: Execute first buy or sell
- **10 Trades**: Complete 10 total trades
- **Early Bird**: Invest in 5 different YouTubers
- **Diamond Hands**: Hold position for 6+ months
- **Weekly Warrior**: 7-day login streak
- **Monthly Master**: 30-day login streak

### Daily Bonus Mechanics
- Base bonus: 100 Ubits
- Streak bonus: +20 Ubits per consecutive day (max 400)
- Maximum daily bonus: 500 Ubits at 20+ day streak
- Resets if user misses a day

## Development Workflow

### Database Migrations
```bash
npm run db:push        # Push schema changes to database
npm run db:push --force # Force sync schema
```

### Running the Application
```bash
npm run dev           # Start development server on port 5000
```

The application automatically:
1. Seeds database with initial YouTubers and achievements
2. Sets up authentication routes
3. Serves both API and frontend on port 5000

### Testing
The app includes test IDs for all interactive elements following the pattern:
- Buttons: `button-{action}-{target}`
- Inputs: `input-{field}`
- Text displays: `text-{content}`
- Cards: `card-{type}-{id}`

## Future Enhancements (Beyond MVP)

### Trading Features
- IPO system for channels crossing 100k subscribers
- Short positions and options contracts
- Index funds (Gaming Giants, Beauty Gurus, Tech Reviews)
- Trading competitions with quarterly seasons
- Price limit orders and stop-loss functionality

### Social Features
- Trading clubs with shared strategies
- Friend leaderboards
- Shareable trade history stories
- Prediction markets for creator milestones

### Creator Integration
- Verified creator program
- Creator Q&A sessions for shareholders
- Shareholder-exclusive content
- Creator performance guidance/predictions

### Real-time Features
- Live price updates using WebSockets
- Real-time leaderboard changes
- Push notifications for price alerts
- Trade execution confirmations

## Environment Variables
- `DATABASE_URL`: PostgreSQL connection string (auto-provided by Replit)
- `SESSION_SECRET`: Session encryption key (auto-provided)
- `REPL_ID`: Replit application ID (auto-provided)
- `REPLIT_DOMAINS`: Allowed callback domains (auto-provided)
- `ISSUER_URL`: OIDC issuer URL (defaults to Replit OIDC)
- `YOUTUBE_API_KEY`: YouTube Data API v3 key for fetching real channel metrics

## YouTube Data API Integration

The platform now integrates with the YouTube Data API to fetch real-time channel statistics:

### Features
- **Real Channel Data**: Live subscriber counts, view counts, and video statistics
- **Dynamic Pricing**: Share prices calculated from actual YouTube metrics
- **Automatic Updates**: Background job updates prices every 24 hours
- **Metrics Tracked**: Subscriber count, average views per video, engagement ratio, upload consistency

### Price Calculation
```
Base Price = (Subscribers / 1M) × 100
Engagement Bonus = Engagement Ratio × 50
Views Bonus = (Avg Views / 1M) × 10
Consistency Bonus = Upload Consistency × 20
Final Price = Base + Engagement + Views + Consistency
```

### API Endpoints
- `POST /api/admin/update-prices` - Manually trigger price update for all channels (admin only)

### Rate Limiting
YouTube API has quota limits (10,000 units/day default). The system:
- Caches channel data for 1 hour using memoization
- Updates prices every 24 hours to conserve quota
- Throttles API calls with 1-second delay between channels

## Notes
- All prices are stored and displayed in Ubits (platform currency)
- Price changes are tracked every 24 hours
- Achievement progress is calculated on-demand
- Leaderboard rankings are computed real-time based on current prices
- Sessions persist for 7 days with automatic token refresh
