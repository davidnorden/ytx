import { db } from "./db";
import { youtubers, achievements } from "@shared/schema";

const SEED_YOUTUBERS = [
  {
    channelId: "UCX6OQ3DkcsbYNE6H8uQQuVA",
    name: "MrBeast",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_lZ5xF7Q6QHXQ6EG5HqT7a6G3wHuIRdPNpxPdBXPvD4wg=s176-c-k-c0x00ffffff-no-rj",
    category: "Entertainment",
    subscriberCount: 298000000,
    currentPrice: 125.50,
    priceChange24h: 2.5,
    averageViews: 85000000,
    engagementRatio: 0.045,
    uploadConsistency: 0.95,
    priceHistory: generatePriceHistory(125.50, 30),
    verified: true,
  },
  {
    channelId: "UCq-Fj5jknLsUf-MWSy4_brA",
    name: "PewDiePie",
    thumbnailUrl: "https://yt3.googleusercontent.com/5oUY3tashyxfqsjO5SGhjT4dus8FkN9CsAHwXWISFrdPYii1FudD4ICtLfuCw6-THJsJbgoY=s176-c-k-c0x00ffffff-no-rj",
    category: "Gaming",
    subscriberCount: 111000000,
    currentPrice: 98.75,
    priceChange24h: -1.2,
    averageViews: 3200000,
    engagementRatio: 0.052,
    uploadConsistency: 0.65,
    priceHistory: generatePriceHistory(98.75, 30),
    verified: true,
  },
  {
    channelId: "UCbCmjCuTUZos6Inko4u57UQ",
    name: "Marques Brownlee",
    thumbnailUrl: "https://yt3.googleusercontent.com/lkH37D712tiouGGsWvfS2b2dqmX0TpPz8LXJbXAFbTf3tNFxFM0pILdGN-CP3L_W_0dGKXMYN1I=s176-c-k-c0x00ffffff-no-rj",
    category: "Tech",
    subscriberCount: 19300000,
    currentPrice: 87.30,
    priceChange24h: 3.8,
    averageViews: 4500000,
    engagementRatio: 0.038,
    uploadConsistency: 0.88,
    priceHistory: generatePriceHistory(87.30, 30),
    verified: true,
  },
  {
    channelId: "UC295-Dw_tDNtZXFeAPAW6Aw",
    name: "Dude Perfect",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_kNkqEJCvZSl7NlPqhwuwXMQDG_cxLcjlqC7UeWxz2IAZA=s176-c-k-c0x00ffffff-no-rj",
    category: "Sports",
    subscriberCount: 60200000,
    currentPrice: 72.90,
    priceChange24h: 1.5,
    averageViews: 18000000,
    engagementRatio: 0.042,
    uploadConsistency: 0.72,
    priceHistory: generatePriceHistory(72.90, 30),
    verified: true,
  },
  {
    channelId: "UCpko_-a4wgz2u_DgDgd9fqA",
    name: "Veritasium",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_mR6rB1tJbqM2VTBvL_S-u65LB-x4L6YDFqiHwG39o0Vw=s176-c-k-c0x00ffffff-no-rj",
    category: "Education",
    subscriberCount: 16200000,
    currentPrice: 65.40,
    priceChange24h: 2.1,
    averageViews: 5800000,
    engagementRatio: 0.035,
    uploadConsistency: 0.80,
    priceHistory: generatePriceHistory(65.40, 30),
    verified: true,
  },
  {
    channelId: "UCX6b17PVsYBQ0ip5gyeme-Q",
    name: "CrashCourse",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_mAcz4VvJ9Sy24HYLSiNuHqVaHg_r5k4MQ5d0p5F56Dcw=s176-c-k-c0x00ffffff-no-rj",
    category: "Education",
    subscriberCount: 15500000,
    currentPrice: 42.50,
    priceChange24h: 0.8,
    averageViews: 850000,
    engagementRatio: 0.028,
    uploadConsistency: 0.92,
    priceHistory: generatePriceHistory(42.50, 30),
    verified: true,
  },
  {
    channelId: "UCBJycsmduvYEL83R_U4JriQ",
    name: "Ninja",
    thumbnailUrl: "https://yt3.googleusercontent.com/UPMfMo17HrqmUlKPtgzPxpuN9OJiS_dmQ8QOJ0KVyEPp6VPDihnQdzTlH5Ga_FQRD7ePsEDJ8g=s176-c-k-c0x00ffffff-no-rj",
    category: "Gaming",
    subscriberCount: 24100000,
    currentPrice: 56.80,
    priceChange24h: -0.5,
    averageViews: 950000,
    engagementRatio: 0.041,
    uploadConsistency: 0.75,
    priceHistory: generatePriceHistory(56.80, 30),
    verified: true,
  },
  {
    channelId: "UCsXVk37bltHxD1rDPwtNM8Q",
    name: "Kurzgesagt",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_mwuEQ5wy9-0lhfOWO0D-njBd9kJFp96N18o2J2wt2hqA=s176-c-k-c0x00ffffff-no-rj",
    category: "Education",
    subscriberCount: 21800000,
    currentPrice: 78.20,
    priceChange24h: 4.2,
    averageViews: 9500000,
    engagementRatio: 0.048,
    uploadConsistency: 0.70,
    priceHistory: generatePriceHistory(78.20, 30),
    verified: true,
  },
  {
    channelId: "UC-lHJZR3Gqxm24_Vd_AJ5Yw",
    name: "Linus Tech Tips",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_kN-Ls5rpqpTkZGPxQ5vPzMqZtWM6M8aQFq_LHzwdVlhw=s176-c-k-c0x00ffffff-no-rj",
    category: "Tech",
    subscriberCount: 15800000,
    currentPrice: 71.60,
    priceChange24h: 1.9,
    averageViews: 2400000,
    engagementRatio: 0.036,
    uploadConsistency: 0.95,
    priceHistory: generatePriceHistory(71.60, 30),
    verified: true,
  },
  {
    channelId: "UCX6OQ3DkcsbYNE6H8uQQuVE",
    name: "Emma Chamberlain",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_m7KiWLVQd8qpEw2jQwBhZHyLPaRnhIiSrLLOI9UX4v4g=s176-c-k-c0x00ffffff-no-rj",
    category: "Lifestyle",
    subscriberCount: 12100000,
    currentPrice: 48.90,
    priceChange24h: -2.1,
    averageViews: 3800000,
    engagementRatio: 0.052,
    uploadConsistency: 0.65,
    priceHistory: generatePriceHistory(48.90, 30),
    verified: true,
  },
  {
    channelId: "UCRijo3ddMTht_IHyNSNXpNQ",
    name: "Corridor Crew",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_ljHfbE5JLZvGKDiBe2rvPILbFQW-czhRGm4QV8cRGYfw=s176-c-k-c0x00ffffff-no-rj",
    category: "Film",
    subscriberCount: 7200000,
    currentPrice: 34.50,
    priceChange24h: 3.2,
    averageViews: 1900000,
    engagementRatio: 0.044,
    uploadConsistency: 0.88,
    priceHistory: generatePriceHistory(34.50, 30),
    verified: false,
  },
  {
    channelId: "UCFhXFikryT4aFcLkLw2LBLA",
    name: "NileRed",
    thumbnailUrl: "https://yt3.googleusercontent.com/ytc/AIdro_nkS0k9DgW9X6tQ8OLRz1TIiMXgJ3W5JXBU7IVT5kZbWg=s176-c-k-c0x00ffffff-no-rj",
    category: "Science",
    subscriberCount: 6900000,
    currentPrice: 52.30,
    priceChange24h: 5.6,
    averageViews: 8200000,
    engagementRatio: 0.042,
    uploadConsistency: 0.60,
    priceHistory: generatePriceHistory(52.30, 30),
    verified: false,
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

    // Seed YouTubers
    console.log("Seeding YouTubers...");
    for (const youtuber of SEED_YOUTUBERS) {
      await db.insert(youtubers).values(youtuber);
    }

    // Seed Achievements
    console.log("Seeding Achievements...");
    for (const achievement of SEED_ACHIEVEMENTS) {
      await db.insert(achievements).values(achievement);
    }

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  }
}
