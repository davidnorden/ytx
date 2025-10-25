import { db } from "./db";
import { youtubers, achievements, ipos } from "@shared/schema";
import { getChannelMetrics, calculatePrice } from "./youtubeService";

const SEED_CHANNELS = [
  // Entertainment & Vlogs
  {
    channelId: "UCX6OQ3DkcsbYNE6H8uQQuVA",
    name: "MrBeast",
    category: "Entertainment",
    verified: true,
  },
  {
    channelId: "UCq-Fj5jknLsUf-MWSy4_brA",
    name: "PewDiePie",
    category: "Gaming",
    verified: true,
  },
  {
    channelId: "UCFFbwnve3yF62-tVXkTyHqg",
    name: "Dhar Mann",
    category: "Entertainment",
    verified: true,
  },
  {
    channelId: "UCHCph-_jLba_9atyCZJPLQQ",
    name: "Ryan's World",
    category: "Entertainment",
    verified: true,
  },
  
  // Tech
  {
    channelId: "UCbCmjCuTUZos6Inko4u57UQ",
    name: "Marques Brownlee",
    category: "Tech",
    verified: true,
  },
  {
    channelId: "UC-lHJZR3Gqxm24_Vd_AJ5Yw",
    name: "Linus Tech Tips",
    category: "Tech",
    verified: true,
  },
  {
    channelId: "UCXuqSBlHAE6Xw-yeJA0Tunw",
    name: "Linus Tech Tips",
    category: "Tech",
    verified: true,
  },
  {
    channelId: "UCVYamHliCI9rw1tHR1xbkfw",
    name: "Dave2D",
    category: "Tech",
    verified: true,
  },
  
  // Gaming
  {
    channelId: "UCBJycsmduvYEL83R_U4JriQ",
    name: "Ninja",
    category: "Gaming",
    verified: true,
  },
  {
    channelId: "UClgRkhTL3_hImCAmdLfDE4g",
    name: "Jacksepticeye",
    category: "Gaming",
    verified: true,
  },
  {
    channelId: "UC-9-kyTW8ZkZNDHQJ6FgpwQ",
    name: "Music",
    category: "Music",
    verified: true,
  },
  {
    channelId: "UCuAXFkgsw1L7xaCfnd5JJOw",
    name: "Rick Beato",
    category: "Music",
    verified: true,
  },
  
  // Education & Science
  {
    channelId: "UCpko_-a4wgz2u_DgDgd9fqA",
    name: "Veritasium",
    category: "Education",
    verified: true,
  },
  {
    channelId: "UCX6b17PVsYBQ0ip5gyeme-Q",
    name: "CrashCourse",
    category: "Education",
    verified: true,
  },
  {
    channelId: "UCsXVk37bltHxD1rDPwtNM8Q",
    name: "Kurzgesagt",
    category: "Education",
    verified: true,
  },
  {
    channelId: "UCFhXFikryT4aFcLkLw2LBLA",
    name: "NileRed",
    category: "Science",
    verified: false,
  },
  {
    channelId: "UC6nSFpj9HTCZ5t-N3Rm3-HA",
    name: "Vsauce",
    category: "Education",
    verified: true,
  },
  {
    channelId: "UCHnyfMqiRRG1u-2MsSQLbXA",
    name: "Veritasium",
    category: "Education",
    verified: true,
  },
  
  // Sports & Fitness
  {
    channelId: "UC295-Dw_tDNtZXFeAPAW6Aw",
    name: "Dude Perfect",
    category: "Sports",
    verified: true,
  },
  
  // Film & Animation
  {
    channelId: "UCRijo3ddMTht_IHyNSNXpNQ",
    name: "Corridor Crew",
    category: "Film",
    verified: false,
  },
  
  // Comedy
  {
    channelId: "UCdQdAbqOX_WV506yj3kGlog",
    name: "Smosh",
    category: "Comedy",
    verified: true,
  },
  {
    channelId: "UCpB959t8iPrxQWj7G6n0ctQ",
    name: "Cody Ko",
    category: "Comedy",
    verified: true,
  },
  
  // Beauty & Lifestyle
  {
    channelId: "UCpJa8K9DpnH0Kkn3JcQL1Pg",
    name: "Safiya Nygaard",
    category: "Beauty",
    verified: true,
  },
  {
    channelId: "UCxSz6JVYmzVhtkraHWZC7HQ",
    name: "NikkieTutorials",
    category: "Beauty",
    verified: true,
  },
  
  // Food & Cooking
  {
    channelId: "UCJFp8uSYCjXOMnkUyb3CQ3Q",
    name: "Tasty",
    category: "Food",
    verified: true,
  },
  {
    channelId: "UCbpMy0Fg74eXXkvxJrtEn3w",
    name: "Joshua Weissman",
    category: "Food",
    verified: true,
  },
  {
    channelId: "UCRIZtPl9nb9RiXc9btSTQNw",
    name: "Bon Appétit",
    category: "Food",
    verified: true,
  },
  
  // DIY & How-To
  {
    channelId: "UCqDc0R81H3HOwNXZ5qyyzaw",
    name: "Mark Rober",
    category: "Science",
    verified: true,
  },
  {
    channelId: "UCy0tKL1T7wFoYcxCe0xjN6Q",
    name: "Technology Connections",
    category: "Tech",
    verified: true,
  },
  
  // Finance & Business
  {
    channelId: "UCbV8vaFXLdZ5Y7FqlZUBq_Q",
    name: "Graham Stephan",
    category: "Finance",
    verified: true,
  },
  {
    channelId: "UCFCEuCsyWP0YkP3CZ3Mr01Q",
    name: "Andrei Jikh",
    category: "Finance",
    verified: true,
  },
];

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

    // Check if data already exists
    const existingYoutubers = await db.select().from(youtubers).limit(1);
    if (existingYoutubers.length > 0) {
      console.log("Database already seeded, skipping...");
      return;
    }

    // Seed YouTubers with real data from YouTube API
    console.log("Seeding YouTubers with real YouTube data...");
    for (const channel of SEED_CHANNELS) {
      try {
        const metrics = await getChannelMetrics(channel.channelId);
        const price = calculatePrice(metrics);
        const priceHistory = generatePriceHistory(price, 30);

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
        
        console.log(`✓ Seeded ${channel.name} with real data`);
        // Add a small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to seed ${channel.name}:`, error);
      }
    }

    // Seed Achievements
    console.log("Seeding Achievements...");
    for (const achievement of SEED_ACHIEVEMENTS) {
      await db.insert(achievements).values(achievement);
    }

    // Seed sample IPOs
    console.log("Seeding sample IPOs...");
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

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
