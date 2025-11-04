# YouTuber Trading Exchange (YTX)

## Overview
YTX is a fantasy stock market platform where YouTubers are publicly traded assets. Users become talent investors, building portfolios of creators they believe will grow, competing on global leaderboards, and earning achievements for trading success. The platform aims to gamify talent investment, offering a unique blend of financial simulation and social engagement centered around YouTube creators.

## User Preferences
I prefer simple language and clear explanations. I want iterative development, with frequent, small updates rather than large, infrequent ones. Please ask for my approval before making any major architectural changes or adding new, significant features. I value a clean and well-structured codebase. Do not make changes to the `server/db.ts` file. Do not make changes to the `client/src/lib/queryClient.ts` file without explicit approval.

## System Architecture

### UI/UX Decisions
- **Design System**: Shadcn UI components with Radix UI primitives, styled using Tailwind CSS and custom design tokens.
- **Color Scheme**: Dark mode optimized background (hsl(240 4% 8%)) with YouTube Red for branding, Neon Green for gains, and Hot Pink for losses.
- **Typography**: Primary font Inter, accent font Space Grotesk for headings, and tabular-nums JetBrains Mono for numerical displays.
- **Components**: Consistent spacing and styling, rounded corners (8px) on cards, `hover-elevate` utility for hover states, and shimmer skeleton loading components.
- **YouTuber Card Features**: Displays latest video thumbnails with hover previews, direct YouTube links, channel thumbnails, category-specific gradient backgrounds, dynamic indicators (fire for hot, lightning for trending), enhanced sparklines, color-coded category badges, and verified badges.
- **Category Color Themes**: Specific gradient themes for various categories (e.g., Gaming: Purple to Pink, Tech: Blue to Cyan).

### Technical Implementations
- **Frontend**: React with TypeScript, Wouter for routing, TanStack Query for server state, React Hook Form with Zod for forms, custom SVG sparklines, Framer Motion and canvas-confetti for animations.
- **Backend**: Node.js with Express, PostgreSQL (Neon-backed), Drizzle ORM, OpenID Connect via Replit Auth, express-session for session management.
- **Economic Model**: 
  - **Total Market Value**: $100 billion USD
  - **Exchange Rate**: 1 ubit = $0.01 USD
  - **Total Ubits in System**: 10 trillion ubits
  - **Supply Distribution**: 50% (5 trillion) for new users, 50% (5 trillion) for rewards/growth
  - **Starting Capital**: 1,000,000 ubits per user ($10,000 USD equivalent)
  - **Maximum Supported Users**: 5 million users
  - **Shares Model**: Each YouTuber is divided into **10 million shares**. Stock prices represent the price **per share**, not the total channel value.
- **Dynamic Pricing Algorithm**: YouTuber stock prices (per share) combine intrinsic value with market sentiment:
  1. **Base Price (Fair Value)**: Calculated from YouTube metrics:
     - Estimate annual revenue (ad + sponsorship) using CPM ($3), view counts, and engagement
     - Apply business valuation multiple (2-5x) based on subscriber count
     - Divide by total shares (10 million) to get price per share in USD
     - Convert to ubits: base_price = (channel_value_usd / 10,000,000) / 0.01
  2. **Demand Multiplier (Market Sentiment)**: Ranges from 0.5x to 2.0x
     - Starts at 1.0x (trading at fair value)
     - Increases when users buy shares (higher demand)
     - Decreases when users sell shares (lower demand)
     - Trading impact: Each 1% of total shares traded moves multiplier by 0.5%
     - Example: Trading 10% of shares moves price by 5%
  3. **Final Price**: current_price = base_price × demand_multiplier
  - **Mean Reversion**: Multiplier gradually returns to 1.0 during daily updates (10% reversion per day)
  - **Concurrency Safety**: Trading impact uses SELECT ... FOR UPDATE locking in PostgreSQL to prevent race conditions when multiple users trade the same YouTuber simultaneously. Demand multiplier updates are atomic and properly serialize concurrent trades.
  - Factors: subscriber count, average views per video, engagement ratio (1-5%), upload consistency
  - Prices update automatically every 24 hours
  - Historical data: 180 days (6 months) of price history tracked per YouTuber
- **Achievement System**: Automatic unlocking based on user actions (e.g., First Trade, Diamond Hands, Login Streaks).
- **Daily Bonus Mechanics**: Progressive daily Ubit bonuses based on login streaks, maxing at 500 Ubits.
- **IPO System**: Comprehensive Initial Public Offering system for channels, offering early investor bonuses and discounted initial prices. It manages active, upcoming, and completed IPOs.
- **Subscription System (Premium)**: Monthly recurring subscription via Stripe:
  - **Pricing**: $10/month subscription
  - **Benefits**: 100,000 Ubits credited monthly (equivalent to $1,000 USD trading capital)
  - **Integration**: Stripe Elements for payment processing, webhooks for event handling
  - **Database Fields**: `stripeCustomerId`, `stripeSubscriptionId`, `subscriptionStatus`, `subscriptionEndDate`
  - **Automation**: Stripe webhooks automatically credit Ubits on `invoice.paid` events
  - **UI Features**: Premium badge indicator in navigation, dedicated `/subscription` page for management
  - **Security**: Webhook signature verification, authenticated API routes, proper error handling

### Feature Specifications
- **User Management**: Replit Auth, starting capital (1,000,000 Ubits), daily bonuses, profile management.
- **YouTuber Trading**: Dynamic pricing, real-time data, search/filter, buy/sell interface.
- **Portfolio Management**: Holdings dashboard, transaction history, portfolio analytics, performance tracking.
- **Social Features**: Global leaderboard, achievement system with rarity tiers.
- **Achievement Notifications**: 
  - Real-time toast notifications when achievements are unlocked
  - Displays achievement name, description, rarity badge (🥉 Common, 🥈 Rare, 💜 Epic, 🏆 Legendary), and Ubit rewards
  - Celebration confetti effects with rarity-themed colors
  - Triggered on trades and daily bonus claims
  - Staggered display for multiple achievements (600ms delay between each)
  - Fetches full achievement details from API for rich notifications
  - 6-second display duration with fallback for fetch failures
- **Admin Dashboard**: Comprehensive admin panel (`/admin`) with:
  - System statistics (total users, YouTubers, transactions, achievements)
  - Manual price recalculation trigger
  - Complete achievements list with rewards display and rarity color coding
  - Badge & Rarity Preview section showing all tiers with visual badges
  - Security: Early return guard, query gating, and useEffect redirect for unauthorized users
  - Access restricted to users with `is_admin = true`

### System Design Choices
- **Shared Schema**: TypeScript types and Drizzle schemas shared between frontend and backend for type safety.
- **Database Schema**: Includes tables for `users` (with Stripe subscription fields), `youtubers`, `portfolio_holdings`, `transactions`, `achievements`, `user_achievements`, `ipos`, `ipo_participations`, and `sessions`.
- **Project Structure**: Organized into `client/`, `server/`, and `shared/` directories, with clear separation for components, pages, hooks, utilities, database, storage, routes, and authentication logic.
- **API Endpoints**: Comprehensive set of RESTful endpoints for authentication, YouTubers, portfolio, transactions, social features, IPOs, and admin operations.
- **Concurrency Safety**:
  - **upsertUser**: Uses atomic INSERT ... ON CONFLICT (users.id) to prevent race conditions during concurrent logins
  - **Trading**: Uses SELECT ... FOR UPDATE locking in PostgreSQL to serialize concurrent trades on the same YouTuber

## External Dependencies
- **Authentication**: Replit Auth (OpenID Connect)
- **Database**: PostgreSQL (via Neon)
- **YouTube Data API v3**: For fetching real-time channel statistics (subscriber counts, view counts, etc.)
- **Payment Processing**: Stripe (Subscriptions, Elements, Webhooks)
- **Frontend Frameworks/Libraries**: React, Wouter, Shadcn UI, Radix UI, Tailwind CSS, TanStack Query, React Hook Form, Zod, Framer Motion, canvas-confetti, @stripe/react-stripe-js.
- **Backend Libraries**: Node.js, Express, Drizzle ORM, express-session, Stripe SDK.