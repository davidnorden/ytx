# YouTuber Trading Exchange (YTX)

## Overview
YTX is a fantasy stock market platform where YouTubers are publicly traded assets. Users become talent investors, building portfolios of creators they believe will grow, competing on global leaderboards, and earning achievements for trading success.

## Core Features (MVP)

### User Management
- **Authentication**: Replit Auth integration with Google, GitHub, Apple, and email/password support
- **Starting Capital**: New users receive 1,000,000 Ubits (platform currency)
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
- **users**: User accounts with Ubits balance, streaks, trade counts, and admin flag
- **youtubers**: Tradeable creator assets with pricing and metrics
- **portfolio_holdings**: User share ownership with average purchase prices
- **transactions**: Complete buy/sell history
- **achievements**: Achievement definitions and unlock criteria
- **user_achievements**: Unlocked achievements per user
- **ipos**: IPO offerings with launch dates, pricing, shares offered/sold, and early investor bonuses
- **ipo_participations**: User IPO investments tracking paid and bonus shares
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
      IPOs.tsx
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
  youtubeService.ts # YouTube Data API integration
  priceUpdateJob.ts # Background price updates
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

### IPO
- `GET /api/ipos` - List all IPOs (upcoming, active, completed)
- `GET /api/ipos/:id` - Get IPO details with YouTuber data
- `POST /api/ipos/:id/participate` - Invest in IPO (validates shares available, calculates bonuses)

### Admin
- `POST /api/admin/update-prices` - Manually trigger price update for all channels (admin only)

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

## IPO System

The platform features a comprehensive IPO (Initial Public Offering) system for YouTuber channels:

### Features
- **Active IPOs**: Currently live offerings with countdown timers and real-time progress
- **Upcoming IPOs**: Scheduled launches with launch dates displayed
- **Completed IPOs**: Historical record of past offerings
- **Early Investor Bonuses**: Participants receive bonus shares (10-20%) at no extra cost
- **Share Accounting**: Bonus shares added without affecting portfolio cost basis
- **Availability Tracking**: Prevents overselling by accounting for both paid and bonus shares
- **IPO Discounts**: Initial prices typically 20-25% below market price

### How It Works
1. User browses active/upcoming IPOs on dedicated IPOs page
2. Clicks "Invest Now" to open participation modal
3. Enters desired share quantity with live cost/bonus calculation
4. System validates funds and share availability (including bonuses)
5. Purchased shares added with correct cost basis
6. Bonus shares credited separately without changing average price
7. IPO auto-completes when all shares (paid + bonus) are allocated
8. Shares immediately tradeable on marketplace

### Database Tables
- `ipos`: Status, launch/end dates, initial price, shares offered/sold, bonus percentage
- `ipo_participations`: User investments with paid shares, bonus shares, and amount paid

### Seeded IPOs
- Active IPO: NileRed with 15% early investor bonus, 10,000 shares at 20% discount
- Upcoming IPO: Corridor Crew with 20% early investor bonus, 5,000 shares at 25% discount

## YouTube Data API Integration

The platform integrates with the YouTube Data API to fetch real-time channel statistics:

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

## Visual Design Enhancements

### YouTuber Card Features
- **Latest Video Thumbnails**: Real YouTube video thumbnails fetched from the YouTube Data API
- **Video Preview on Hover**: Hover over video thumbnails to see the full video title with gradient overlay
- **Direct YouTube Links**: Click thumbnails to watch videos directly on YouTube
- **Channel Thumbnails**: Actual channel profile pictures from YouTube
- **Category-Specific Gradients**: Each category (Gaming, Tech, Education, etc.) has unique gradient backgrounds
- **Dynamic Indicators**: 
  - 🔥 Fire badge for "hot" YouTubers (>5% price increase)
  - ⚡ Lightning bolt for trending creators (>3% price movement)
- **Enhanced Sparklines**: Gradient-filled price history charts with smooth animations
- **Colorful Category Badges**: Color-coded badges matching category themes
- **Verified Badges**: Special styling for verified creators
- **Hover Effects**: Smooth gradient opacity changes on card hover

### Category Color Themes
- **Gaming**: Purple to Pink gradients
- **Tech**: Blue to Cyan gradients
- **Education**: Green to Emerald gradients
- **Entertainment**: Yellow to Orange gradients
- **Science**: Cyan to Blue gradients
- **Sports**: Red to Orange gradients
- **Film**: Indigo to Purple gradients
- **Comedy**: Pink to Rose gradients
- **Beauty**: Rose to Pink gradients
- **Food**: Orange to Amber gradients
- **Music**: Violet to Purple gradients
- **Finance**: Emerald to Green gradients

## Notes
- All prices are stored and displayed in Ubits (platform currency)
- Price changes are tracked every 24 hours
- Achievement progress is calculated on-demand
- Leaderboard rankings are computed real-time based on current prices
- Sessions persist for 7 days with automatic token refresh
- Platform features 27+ YouTubers across 12 different categories
