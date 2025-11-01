import { db } from "./db";
import { youtubers, achievements, ipos } from "@shared/schema";
import { getChannelMetrics, calculatePrice } from "./youtubeService";
import { POPULAR_CHANNELS } from "./popularChannels";

// Use the comprehensive list of 200 popular YouTubers
const SEED_CHANNELS = POPULAR_CHANNELS;

const SEED_ACHIEVEMENTS = [
  {
    id: "first_trade",
    name: "First Steps",
    description: "Execute your first trade",
    icon: "Award",
    category: "trading",
    requirement: 1,
    rarity: "common",
  },
  {
    id: "10_trades",
    name: "Active Trader",
    description: "Complete 10 trades",
    icon: "Trophy",
    category: "trading",
    requirement: 10,
    rarity: "rare",
  },
  {
    id: "50_trades",
    name: "Market Veteran",
    description: "Execute 50 successful trades",
    icon: "Star",
    category: "trading",
    requirement: 50,
    rarity: "epic",
  },
  {
    id: "diamond_hands",
    name: "Diamond Hands",
    description: "Hold a position for 6+ months",
    icon: "Sparkles",
    category: "portfolio",
    requirement: 1,
    rarity: "legendary",
  },
  {
    id: "early_bird",
    name: "Early Bird",
    description: "Invest in 5 different YouTubers",
    icon: "Trophy",
    category: "portfolio",
    requirement: 5,
    rarity: "rare",
  },
  {
    id: "diversified",
    name: "Diversified Portfolio",
    description: "Own shares in 10 different creators",
    icon: "Star",
    category: "portfolio",
    requirement: 10,
    rarity: "epic",
  },
  {
    id: "week_streak",
    name: "Weekly Warrior",
    description: "Claim daily bonus for 7 days in a row",
    icon: "Award",
    category: "social",
    requirement: 7,
    rarity: "rare",
  },
  {
    id: "month_streak",
    name: "Monthly Master",
    description: "Maintain 30-day login streak",
    icon: "Sparkles",
    category: "social",
    requirement: 30,
    rarity: "legendary",
  },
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

    // Seed Achievements (only if none exist)
    const existingAchievements = await db.select().from(achievements).limit(1);
    if (existingAchievements.length === 0) {
      console.log("\nSeeding Achievements...");
      for (const achievement of SEED_ACHIEVEMENTS) {
        await db.insert(achievements).values(achievement);
      }
      console.log(`✓ Seeded ${SEED_ACHIEVEMENTS.length} achievements`);
    } else {
      console.log("\nAchievements already exist, skipping...");
    }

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
