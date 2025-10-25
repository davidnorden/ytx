# YouTuber Trading Exchange (YTX) - Design Guidelines

## Design Approach

**Reference-Based Strategy**: Drawing inspiration from modern fintech platforms (Robinhood, Trading212), gaming interfaces (Steam, Epic Games), and fantasy sports dashboards (ESPN Fantasy) to create a thrilling, gamified trading experience that balances financial data presentation with playful YouTube aesthetics.

## Core Design Principles

1. **Financial + Playful Fusion**: Blend serious trading terminal functionality with YouTube's energetic, creator-focused personality
2. **Data Visibility**: All critical metrics (prices, changes, portfolio value) must be immediately scannable
3. **Celebration-Driven**: Successful trades and achievements should feel rewarding with visual feedback
4. **Mobile-First Trading**: Ensure all trading actions work seamlessly on mobile devices

---

## Typography

**Primary Font**: Inter (via Google Fonts) - Modern, highly readable for financial data
- Hero/Large Numbers: 600-700 weight, 48-72px
- Section Headers: 600 weight, 32-40px  
- Card Titles/YouTuber Names: 600 weight, 20-24px
- Body Text: 400 weight, 16px
- Financial Data/Metrics: 500-600 weight, 14-18px (tabular numbers)
- Small Labels/Captions: 400 weight, 12-14px

**Accent Font**: Space Grotesk (via Google Fonts) - For branding, special badges, and achievement titles
- Logo/Branding: 700 weight
- Achievement Names: 600 weight
- Call-to-action buttons: 600 weight

**Number Formatting**: Always use monospace variant for price displays to prevent layout shifts

---

## Layout System

**Spacing Scale**: Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Tight spacing (cards, components): p-4, gap-2
- Standard sections: py-12 to py-16, px-6
- Large sections: py-24, container max-w-7xl
- Card grids: gap-6 on desktop, gap-4 on mobile

**Grid Patterns**:
- Portfolio cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4
- Leaderboard: Single column with alternating row backgrounds
- YouTuber listings: grid-cols-1 md:grid-cols-2 with larger card size
- Stats/metrics: grid-cols-2 md:grid-cols-4 for quick stat displays

**Container Hierarchy**:
- Full-width sections with inner max-w-7xl mx-auto
- Card components with defined width constraints (min-w-[320px])
- Charts and graphs: responsive aspect ratios (16:9 for performance charts)

---

## Component Library

### Navigation
**Top Bar** (sticky):
- Logo + "YTX" wordmark (left)
- Search bar (center, expandable on mobile)
- Ubit balance display with icon (right side)
- User avatar + portfolio value dropdown (right)
- Mobile: Hamburger menu with slide-out navigation

### Trading Cards (YouTuber Assets)
**Card Structure**:
- Gradient border effect (subtle glow for high-performers)
- YouTuber thumbnail (circular or rounded square, 80-120px)
- Name + verification badge (if applicable)
- Current share price (large, prominent)
- 24hr change percentage with up/down arrow icon
- Micro sparkline chart (last 7 days)
- Category badge (Gaming, Beauty, Tech, etc.)
- Quick trade buttons (Buy/Sell) with quantities

**Hover States**: 
- Subtle lift effect (transform: translateY(-4px))
- Enhanced border glow
- Chart animation on hover

### Portfolio Dashboard
**Layout**:
- Total portfolio value card (hero position, largest)
- 24hr gain/loss with percentage (green/pink indicator)
- Top 3 performing assets (compact cards)
- Recent transactions list (last 10)
- Portfolio allocation donut chart
- Quick stats grid: Total Assets Owned, Best Performer, Available Ubits, Trading Level

### Charts & Data Visualization
- **Sparklines**: Thin line charts for 24hr trends (height: 40-60px)
- **Portfolio Performance**: Area chart with gradient fill
- **Price History**: Candlestick or line chart with zoom controls
- **Allocation Chart**: Donut chart with legend showing top holdings

**Chart Colors**:
- Positive trends: Neon green (#00FF88 or similar)
- Negative trends: Hot pink (#FF006E or similar)
- Neutral/baseline: Gray (#6B7280)

### Achievement Badges
**Design**: 
- Hexagonal or shield-shaped containers
- Icon/illustration in center
- Metallic gradient backgrounds (bronze, silver, gold, platinum)
- Outer glow effect for rare achievements
- Progress bar for incomplete achievements
- Name below badge in accent font

**Display**:
- Achievement wall: Grid layout (4-5 per row on desktop)
- Pop-up modal for new achievements with confetti animation
- Mini badges in user profile header (top 3)

### Leaderboard
**Structure**:
- Rank number (with medal icons for top 3)
- User avatar + username
- Portfolio value (large, formatted)
- 24hr change percentage
- Total assets owned
- Highlight current user's row

### Trading Interface (Buy/Sell Modal)
**Components**:
- YouTuber preview (thumbnail + name + current price)
- Quantity selector (stepper with min/max)
- Live calculation of total cost
- Available Ubits display
- Confirm button (disabled until valid)
- Estimated price impact warning

### Forms & Inputs
- Input fields with subtle inner glow on focus
- Labels above inputs (12-14px)
- Error states with pink accent color
- Success states with green accent color
- Quantity steppers with +/- buttons

### Call-to-Action Buttons
**Primary** (Trading actions):
- Bold, large (px-8 py-4)
- Green background for Buy, Pink for Sell
- White text, 600 weight
- Subtle shadow + hover lift

**Secondary** (Navigation, filters):
- Outlined style with current accent color
- Hover: filled with subtle background

**Ghost** (Tertiary actions):
- Text only with hover background

---

## Animation Guidelines

**Use Sparingly - Purposeful Celebrations Only**:

1. **Confetti**: Triggered ONLY on successful trades (not every page load)
   - Use lightweight library (canvas-confetti)
   - Brief duration (2-3 seconds)
   - Launch from trade button position

2. **Achievement Unlock**: Modal slide-in from top with badge scale-up animation

3. **Price Updates**: 
   - Gentle pulse on price change
   - Color flash (green/pink) lasting 1 second
   - Sparkline draws smoothly over 0.5s

4. **Card Interactions**:
   - Hover: Smooth lift (0.2s ease-out)
   - No auto-playing animations on cards

5. **Chart Reveals**: Fade-in + draw animation on initial load only

**Performance**: All animations use transform and opacity only (GPU-accelerated)

---

## Images

### Hero Section
**Large Hero Image**: YES - Full-width hero section
- **Description**: Dynamic composite showing holographic YouTuber trading cards floating in a dark, futuristic space with subtle particle effects and glowing price tickers. Should evoke both Wall Street energy and YouTube's creative culture.
- **Placement**: Top of homepage, full viewport height (80vh)
- **Overlay**: Dark gradient overlay (bottom to top) for text readability
- **Content Over Image**: 
  - Hero headline: "Trade Your Favorite Creators"
  - Subheadline: "Build your portfolio of YouTube's rising stars"
  - Primary CTA: "Start Trading with 10,000 Ubits" (blurred background button)
  - Trust indicator: "Join 50,000+ talent investors"

### Supporting Images
- **YouTuber Thumbnails**: Profile images for each tradable creator (circular crops, 80-120px)
- **Achievement Icons**: Custom illustrations for each badge type
- **Empty States**: Friendly illustrations when portfolio is empty ("Start building your empire")
- **Category Headers**: Visual representations for Gaming, Beauty, Tech, etc. sections

### Image Treatment
- All images: Subtle border radius (8-12px)
- Hover: Slight brightness increase (filter: brightness(1.1))
- Loading states: Skeleton screens with shimmer effect

---

## Responsive Behavior

**Breakpoints**:
- Mobile: Base (< 768px) - Single column, stacked cards, bottom sheet for trading
- Tablet: md (768px+) - 2 columns, side drawer for portfolio
- Desktop: lg (1024px+) - 3-4 columns, full dashboard layout
- Large: xl (1280px+) - Maximum 4 columns, enhanced data density

**Mobile Optimizations**:
- Fixed bottom navigation bar with key actions
- Swipeable cards for portfolio browsing
- Sticky portfolio value header
- Collapsible sections with accordions
- Touch-friendly button sizes (min 44px height)