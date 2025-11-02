import { db } from "./db";
import { youtubers, achievements, ipos } from "@shared/schema";
import { getChannelMetrics, calculatePrice } from "./youtubeService";
import { POPULAR_CHANNELS } from "./popularChannels";

// Use the comprehensive list of 200 popular YouTubers
const SEED_CHANNELS = POPULAR_CHANNELS;

const SEED_ACHIEVEMENTS = [
  // Trading Activity Badges (1-10) - Mix of strategies
  { id: "first_trade", name: "First Steps", description: "Execute your first trade", icon: "Award", category: "trading", requirement: 1, rarity: "common", ubitReward: 500, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "day_trader", name: "Day Trader", description: "Make 5+ trades in a single day", icon: "Zap", category: "trading", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "power_hour", name: "Power Hour", description: "Complete 3 trades within 60 minutes", icon: "Clock", category: "trading", requirement: 3, rarity: "rare", ubitReward: 2000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "diversification_master", name: "Diversification Master", description: "Own shares in 10+ different YouTubers simultaneously", icon: "Network", category: "portfolio", requirement: 10, rarity: "epic", ubitReward: 5000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "big_spender", name: "Big Spender", description: "Make a single trade worth 100,000+ ubits", icon: "DollarSign", category: "trading", requirement: 100000, rarity: "epic", ubitReward: 7500, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA", "UC-lHJZR3Gqxm24_Vd_AJ5Yw"] },
  { id: "penny_pincher", name: "Penny Pincher", description: "Successfully profit from a YouTuber priced under 100 ubits", icon: "TrendingUp", category: "trading", requirement: 1, rarity: "common", ubitReward: 1000, visualStrategy: "category", categoryFilter: "Education", youtuberIds: null },
  { id: "10_trades", name: "Active Trader", description: "Complete 10 trades", icon: "Trophy", category: "trading", requirement: 10, rarity: "rare", ubitReward: 2000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "50_trades", name: "Market Veteran", description: "Execute 50 successful trades", icon: "Star", category: "trading", requirement: 50, rarity: "epic", ubitReward: 6000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "speed_demon", name: "Speed Demon", description: "Complete 10 trades in under 10 minutes", icon: "Rocket", category: "trading", requirement: 10, rarity: "epic", ubitReward: 7000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCq-Fj5jknLsUf-MWSy4_brA", "UCbRP3c757lWg9M-U7TyEkXA"] },
  { id: "market_maker", name: "Market Maker", description: "Have open positions in 20+ different YouTubers", icon: "Briefcase", category: "portfolio", requirement: 20, rarity: "legendary", ubitReward: 12000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },

  // Investment Performance (11-20)
  { id: "diamond_hands", name: "Diamond Hands", description: "Hold a position for 30+ days without selling", icon: "Gem", category: "portfolio", requirement: 30, rarity: "legendary", ubitReward: 15000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "first_blood", name: "First Blood", description: "Make your first profitable trade", icon: "Target", category: "trading", requirement: 1, rarity: "common", ubitReward: 750, visualStrategy: "category", categoryFilter: "Finance", youtuberIds: null },
  { id: "the_oracle", name: "The Oracle", description: "Buy a YouTuber whose price increases 50%+ within 7 days", icon: "Eye", category: "trading", requirement: 1, rarity: "epic", ubitReward: 6500, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA"] },
  { id: "contrarian", name: "Contrarian", description: "Make 10+ profitable trades", icon: "TrendingDown", category: "trading", requirement: 10, rarity: "rare", ubitReward: 3000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "market_timing", name: "Market Timing", description: "Sell at peak price (within top 5% of YouTuber's all-time high)", icon: "ChartLine", category: "trading", requirement: 1, rarity: "epic", ubitReward: 5500, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "portfolio_king", name: "Portfolio King", description: "Reach a total portfolio value of 10 million ubits", icon: "Crown", category: "portfolio", requirement: 10000000, rarity: "legendary", ubitReward: 20000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA", "UC-lHJZR3Gqxm24_Vd_AJ5Yw", "UCq-Fj5jknLsUf-MWSy4_brA"] },
  { id: "millionaire", name: "Millionaire", description: "Reach 1 million ubits in total profit", icon: "Coins", category: "portfolio", requirement: 1000000, rarity: "legendary", ubitReward: 10000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "the_comeback", name: "The Comeback", description: "Recover from a 50%+ portfolio loss to break even", icon: "Activity", category: "portfolio", requirement: 1, rarity: "epic", ubitReward: 8000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "risk_taker", name: "Risk Taker", description: "Lose 100,000+ ubits in a single trade", icon: "AlertTriangle", category: "trading", requirement: 100000, rarity: "rare", ubitReward: 1500, visualStrategy: "category", categoryFilter: "Entertainment", youtuberIds: null },
  { id: "steady_gains", name: "Steady Gains", description: "Achieve 7 consecutive profitable days", icon: "BarChart", category: "portfolio", requirement: 7, rarity: "epic", ubitReward: 7000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },

  // Category Mastery (21-25) - All use category strategy
  { id: "gaming_guru", name: "Gaming Guru", description: "Own 5+ gaming YouTubers simultaneously", icon: "Gamepad2", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "category", categoryFilter: "Gaming", youtuberIds: null },
  { id: "tech_titan", name: "Tech Titan", description: "Own 5+ tech YouTubers simultaneously", icon: "Cpu", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "category", categoryFilter: "Tech", youtuberIds: null },
  { id: "music_mogul", name: "Music Mogul", description: "Own 5+ music YouTubers simultaneously", icon: "Music", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "category", categoryFilter: "Music", youtuberIds: null },
  { id: "fitness_fanatic", name: "Fitness Fanatic", description: "Own 5+ fitness YouTubers simultaneously", icon: "Dumbbell", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "category", categoryFilter: "Fitness", youtuberIds: null },
  { id: "comedy_collector", name: "Comedy Collector", description: "Own 5+ comedy/entertainment YouTubers simultaneously", icon: "Laugh", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2500, visualStrategy: "category", categoryFilter: "Comedy", youtuberIds: null },

  // Precision & Timing (26-30)
  { id: "bottom_fisher", name: "Bottom Fisher", description: "Make a single trade with 50%+ profit", icon: "Anchor", category: "trading", requirement: 1, rarity: "rare", ubitReward: 3000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "peak_seller", name: "Peak Seller", description: "Sell when demand multiplier is above 1.8x and profit", icon: "MountainSnow", category: "trading", requirement: 1, rarity: "rare", ubitReward: 3000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCbRP3c757lWg9M-U7TyEkXA"] },
  { id: "perfect_timing", name: "Perfect Timing", description: "Buy and sell the same YouTuber for 30%+ gain", icon: "Timer", category: "trading", requirement: 1, rarity: "epic", ubitReward: 6000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "patient_investor", name: "Patient Investor", description: "Hold a position for 90+ days", icon: "Hourglass", category: "portfolio", requirement: 90, rarity: "legendary", ubitReward: 18000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },

  // Special Achievements (31-35)
  { id: "night_owl", name: "Night Owl", description: "Make a trade between midnight and 5 AM", icon: "Moon", category: "special", requirement: 1, rarity: "common", ubitReward: 800, visualStrategy: "category", categoryFilter: "Gaming", youtuberIds: null },
  { id: "early_bird_special", name: "Early Bird", description: "Make a trade between 5 AM and 8 AM", icon: "Sunrise", category: "special", requirement: 1, rarity: "common", ubitReward: 800, visualStrategy: "category", categoryFilter: "Lifestyle", youtuberIds: null },
  { id: "portfolio_balancer", name: "Portfolio Balancer", description: "Have equal investments (within 10%) across 5+ YouTubers", icon: "Scale", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2800, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "the_influencer", name: "The Influencer", description: "Own shares in a YouTuber with 10M+ subscribers", icon: "Users", category: "portfolio", requirement: 1, rarity: "rare", ubitReward: 2200, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA", "UC-lHJZR3Gqxm24_Vd_AJ5Yw"] },
  { id: "small_cap_specialist", name: "Small Cap Specialist", description: "Own shares in 5+ YouTubers with under 1M subscribers", icon: "Sparkles", category: "portfolio", requirement: 5, rarity: "rare", ubitReward: 2600, visualStrategy: "category", categoryFilter: "Education", youtuberIds: null },

  // Streak & Consistency (36-45)
  { id: "week_streak", name: "Week Warrior", description: "Log in 7 days in a row", icon: "Calendar", category: "streak", requirement: 7, rarity: "rare", ubitReward: 2000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "month_streak", name: "Monthly Master", description: "Maintain 30-day login streak", icon: "CalendarCheck", category: "streak", requirement: 30, rarity: "legendary", ubitReward: 10000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCq-Fj5jknLsUf-MWSy4_brA", "UCbRP3c757lWg9M-U7TyEkXA", "UCX6OQ3DkcsbYNE6H8uQQuVA"] },
  { id: "trade_aholic", name: "Trade-a-holic", description: "Make at least 3 trades per day for 14 consecutive days", icon: "Repeat", category: "streak", requirement: 14, rarity: "epic", ubitReward: 8000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "the_grinder", name: "The Grinder", description: "Complete 100 total trades", icon: "Award", category: "trading", requirement: 100, rarity: "epic", ubitReward: 9000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "the_professional", name: "The Professional", description: "Complete 500 total trades", icon: "Briefcase", category: "trading", requirement: 500, rarity: "legendary", ubitReward: 25000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA", "UC-lHJZR3Gqxm24_Vd_AJ5Yw"] },
  { id: "perfect_week", name: "Perfect Week", description: "Profit every single day for 7 consecutive days", icon: "CheckCheck", category: "portfolio", requirement: 7, rarity: "legendary", ubitReward: 12000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "unstoppable", name: "Unstoppable", description: "Log in for 365 consecutive days", icon: "Flame", category: "streak", requirement: 365, rarity: "legendary", ubitReward: 50000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "century_club", name: "Century Club", description: "Log in 100 days in a row", icon: "Trophy", category: "streak", requirement: 100, rarity: "legendary", ubitReward: 15000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCq-Fj5jknLsUf-MWSy4_brA"] },
  { id: "consistency_champion", name: "Consistency Champion", description: "Check portfolio 5 days in a row", icon: "BarChart3", category: "streak", requirement: 5, rarity: "common", ubitReward: 600, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "daily_trader", name: "Daily Trader", description: "Make at least 1 trade per day for 7 consecutive days", icon: "CalendarDays", category: "streak", requirement: 7, rarity: "rare", ubitReward: 3000, visualStrategy: "category", categoryFilter: "Finance", youtuberIds: null },

  // Social & Discovery (46-51)
  { id: "early_adopter", name: "Early Adopter", description: "Be among the first 100 investors in an IPO", icon: "Rocket", category: "social", requirement: 1, rarity: "rare", ubitReward: 2800, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "trendsetter", name: "Trendsetter", description: "Buy a YouTuber before they trend (get fire/lightning indicator)", icon: "TrendingUp", category: "social", requirement: 1, rarity: "epic", ubitReward: 5000, visualStrategy: "specific", categoryFilter: null, youtuberIds: ["UCX6OQ3DkcsbYNE6H8uQQuVA"] },
  { id: "category_connoisseur", name: "Category Connoisseur", description: "Own shares from all 10+ different categories", icon: "Grid3x3", category: "portfolio", requirement: 10, rarity: "epic", ubitReward: 7500, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
  { id: "whale_watcher", name: "Whale Watcher", description: "Own 1% or more of a single YouTuber's total shares", icon: "Fish", category: "portfolio", requirement: 1, rarity: "legendary", ubitReward: 20000, visualStrategy: "hero", categoryFilter: null, youtuberIds: null },
  { id: "the_collector", name: "The Collector", description: "Unlock 25+ different achievement badges", icon: "Star", category: "social", requirement: 25, rarity: "legendary", ubitReward: 30000, visualStrategy: "dynamic", categoryFilter: null, youtuberIds: null },
];

function generatePriceHistory(currentPrice: number, days: number): { timestamp: number; price: number }[] {
  const history: { timestamp: number; price: number }[] = [];
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  for (let i = days - 1; i >= 0; i--) {
    const variance = (Math.random() - 0.5) * 0.1; // ±10% max change
    const price = currentPrice * (1 + variance * (i / days));
    history.push({
      timestamp: now - i * dayMs,
      price: Math.max(price, 10), // Minimum price of 10
    });
  }

  return history;
}

export async function seedDatabase() {
  try {
    console.log("Seeding database...");

    // Get existing YouTubers to check which channels are already seeded
    const existingYoutubers = await db.select().from(youtubers);
    const existingChannelIds = new Set(existingYoutubers.map(y => y.channelId));
    
    console.log(`Found ${existingYoutubers.length} existing YouTubers in database`);
    console.log(`Will attempt to seed ${SEED_CHANNELS.length - existingChannelIds.size} new channels...`);

    // Seed YouTubers with real data from YouTube API
    let successCount = 0;
    let skipCount = 0;
    let errorCount = 0;
    
    for (const channel of SEED_CHANNELS) {
      // Skip if channel already exists
      if (existingChannelIds.has(channel.channelId)) {
        skipCount++;
        continue;
      }
      
      try {
        const metrics = await getChannelMetrics(channel.channelId);
        const totalShares = 10000000; // 10 million shares per YouTuber
        const price = calculatePrice(metrics, totalShares);
        const priceHistory = generatePriceHistory(price, 180); // 6 months of history

        // Fetch channel thumbnail and latest video
        const channelDetails = await (async () => {
          try {
            const response = await fetch(
              `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=${channel.channelId}&key=${process.env.YOUTUBE_API_KEY}`
            );
            if (!response.ok) return null;
            const data = await response.json();
            return data.items?.[0]?.snippet || null;
          } catch {
            return null;
          }
        })();

        // Fetch latest video details
        const latestVideo = await (async () => {
          try {
            const uploadsPlaylistId = `UU${channel.channelId.slice(2)}`;
            const playlistRes = await fetch(
              `https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&playlistId=${uploadsPlaylistId}&maxResults=1&key=${process.env.YOUTUBE_API_KEY}`
            );
            if (!playlistRes.ok) return null;
            const playlistData = await playlistRes.json();
            const videoId = playlistData.items?.[0]?.contentDetails?.videoId;
            if (!videoId) return null;

            const videoRes = await fetch(
              `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${process.env.YOUTUBE_API_KEY}`
            );
            if (!videoRes.ok) return null;
            const videoData = await videoRes.json();
            const video = videoData.items?.[0];
            if (!video) return null;

            return {
              videoId: video.id,
              title: video.snippet.title,
              thumbnail: video.snippet.thumbnails.high.url,
              publishedAt: video.snippet.publishedAt,
            };
          } catch {
            return null;
          }
        })();
        
        await db.insert(youtubers).values({
          channelId: channel.channelId,
          name: channel.name,
          thumbnailUrl: channelDetails?.thumbnails?.high?.url || null,
          category: channel.category,
          subscriberCount: metrics.subscriberCount,
          basePrice: price,
          demandMultiplier: 1.0,
          currentPrice: price,
          priceChange24h: (Math.random() - 0.5) * 5,
          averageViews: Math.round(metrics.avgViewsPerVideo),
          engagementRatio: metrics.engagementRatio,
          uploadConsistency: metrics.uploadConsistency,
          priceHistory,
          verified: channel.verified,
          latestVideoId: latestVideo?.videoId || null,
          latestVideoTitle: latestVideo?.title || null,
          latestVideoThumbnail: latestVideo?.thumbnail || null,
          latestVideoPublishedAt: latestVideo?.publishedAt || null,
        });
        
        successCount++;
        console.log(`✓ Seeded ${channel.name} with real data (${successCount} new channels added)`);
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        errorCount++;
        console.error(`✗ Failed to seed ${channel.name}:`, error);
      }
    }
    
    console.log(`\n=== Seeding Summary ===`);
    console.log(`✓ Successfully added: ${successCount} new YouTubers`);
    console.log(`⊘ Skipped (already exist): ${skipCount} channels`);
    console.log(`✗ Failed: ${errorCount} channels`);
    console.log(`Total in database: ${existingYoutubers.length + successCount} YouTubers`);

    // Seed Achievements (insert missing ones)
    const existingAchievements = await db.select().from(achievements);
    const existingAchievementIds = new Set(existingAchievements.map(a => a.id));
    
    const missingAchievements = SEED_ACHIEVEMENTS.filter(a => !existingAchievementIds.has(a.id));
    
    if (missingAchievements.length > 0) {
      console.log(`\nSeeding ${missingAchievements.length} missing achievements...`);
      for (const achievement of missingAchievements) {
        await db.insert(achievements).values(achievement);
      }
      console.log(`✓ Seeded ${missingAchievements.length} new achievements`);
    }
    
    console.log(`Total achievements in database: ${existingAchievements.length + missingAchievements.length}`);

    // Seed sample IPOs (only if none exist)
    const existingIPOs = await db.select().from(ipos).limit(1);
    if (existingIPOs.length === 0) {
      console.log("\nSeeding sample IPOs...");
      const allYoutubers = await db.select().from(youtubers);
      if (allYoutubers.length > 0) {
      // Active IPO
      const activeChannel = allYoutubers[allYoutubers.length - 1]; // Use last channel
      const activeLaunch = new Date();
      activeLaunch.setDate(activeLaunch.getDate() - 1); // Launched yesterday
      const activeEnd = new Date(activeLaunch);
      activeEnd.setDate(activeEnd.getDate() + 7); // 7-day IPO

      await db.insert(ipos).values({
        youtuberId: activeChannel.id,
        status: "active",
        launchDate: activeLaunch,
        endDate: activeEnd,
        initialPrice: activeChannel.currentPrice * 0.8, // 20% discount
        sharesOffered: 10000,
        earlyInvestorBonus: 0.15, // 15% bonus shares
      });
      console.log(`✓ Created active IPO for ${activeChannel.name}`);

      // Upcoming IPO
      if (allYoutubers.length > 1) {
        const upcomingChannel = allYoutubers[allYoutubers.length - 2];
        const upcomingLaunch = new Date();
        upcomingLaunch.setDate(upcomingLaunch.getDate() + 3); // Launch in 3 days
        const upcomingEnd = new Date(upcomingLaunch);
        upcomingEnd.setDate(upcomingEnd.getDate() + 7);

        await db.insert(ipos).values({
          youtuberId: upcomingChannel.id,
          status: "upcoming",
          launchDate: upcomingLaunch,
          endDate: upcomingEnd,
          initialPrice: upcomingChannel.currentPrice * 0.75, // 25% discount
          sharesOffered: 5000,
          earlyInvestorBonus: 0.20, // 20% bonus shares for upcoming
        });
        console.log(`✓ Created upcoming IPO for ${upcomingChannel.name}`);
      }
      }
    } else {
      console.log("\nIPOs already exist, skipping...");
    }

    console.log("\nDatabase seeding complete!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
