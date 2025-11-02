import { db } from "./db";
import { youtubers, portfolioHoldings, Achievement } from "@shared/schema";
import { eq, inArray, sql } from "drizzle-orm";

export interface AchievementImagery {
  strategy: string;
  images: {
    url: string;
    channelName?: string;
    videoTitle?: string;
  }[];
  heroImage?: {
    url: string;
    channelName?: string;
    videoTitle?: string;
  };
}

/**
 * Fetch YouTuber thumbnails from a specific category
 * Strategy: "category" - Show thumbnails from YouTubers in specific categories
 */
export async function getCategoryThumbnails(categoryFilter: string, limit: number = 6): Promise<AchievementImagery> {
  const categoryYoutubers = await db
    .select({
      name: youtubers.name,
      thumbnailUrl: youtubers.thumbnailUrl,
      latestVideoThumbnail: youtubers.latestVideoThumbnail,
      latestVideoTitle: youtubers.latestVideoTitle,
    })
    .from(youtubers)
    .where(eq(youtubers.category, categoryFilter))
    .orderBy(sql`RANDOM()`)
    .limit(limit);

  const images = categoryYoutubers
    .map(yt => ({
      url: yt.latestVideoThumbnail || yt.thumbnailUrl || "",
      channelName: yt.name,
      videoTitle: yt.latestVideoTitle || undefined,
    }))
    .filter(img => img.url);

  return {
    strategy: "category",
    images,
  };
}

/**
 * Fetch specific YouTubers by their channel IDs
 * Strategy: "specific" - Handpicked YouTubers that match achievement theme
 */
export async function getSpecificYouTubers(youtuberChannelIds: string[], limit: number = 6): Promise<AchievementImagery> {
  const specificYoutubers = await db
    .select({
      name: youtubers.name,
      thumbnailUrl: youtubers.thumbnailUrl,
      latestVideoThumbnail: youtubers.latestVideoThumbnail,
      latestVideoTitle: youtubers.latestVideoTitle,
    })
    .from(youtubers)
    .where(inArray(youtubers.channelId, youtuberChannelIds))
    .limit(limit);

  const images = specificYoutubers
    .map(yt => ({
      url: yt.latestVideoThumbnail || yt.thumbnailUrl || "",
      channelName: yt.name,
      videoTitle: yt.latestVideoTitle || undefined,
    }))
    .filter(img => img.url);

  return {
    strategy: "specific",
    images,
  };
}

/**
 * Fetch YouTubers from user's actual portfolio
 * Strategy: "dynamic" - Show thumbnails from YouTubers the user owns
 */
export async function getDynamicPortfolioThumbnails(userId: string, limit: number = 6): Promise<AchievementImagery> {
  const userHoldings = await db
    .select({
      name: youtubers.name,
      thumbnailUrl: youtubers.thumbnailUrl,
      latestVideoThumbnail: youtubers.latestVideoThumbnail,
      latestVideoTitle: youtubers.latestVideoTitle,
    })
    .from(portfolioHoldings)
    .innerJoin(youtubers, eq(portfolioHoldings.youtuberId, youtubers.id))
    .where(eq(portfolioHoldings.userId, userId))
    .orderBy(sql`RANDOM()`)
    .limit(limit);

  // If user has no holdings, fall back to random YouTubers
  if (userHoldings.length === 0) {
    const randomYoutubers = await db
      .select({
        name: youtubers.name,
        thumbnailUrl: youtubers.thumbnailUrl,
        latestVideoThumbnail: youtubers.latestVideoThumbnail,
        latestVideoTitle: youtubers.latestVideoTitle,
      })
      .from(youtubers)
      .orderBy(sql`RANDOM()`)
      .limit(limit);

    const images = randomYoutubers
      .map(yt => ({
        url: yt.latestVideoThumbnail || yt.thumbnailUrl || "",
        channelName: yt.name,
        videoTitle: yt.latestVideoTitle || undefined,
      }))
      .filter(img => img.url);

    return {
      strategy: "dynamic",
      images,
    };
  }

  const images = userHoldings
    .map(yt => ({
      url: yt.latestVideoThumbnail || yt.thumbnailUrl || "",
      channelName: yt.name,
      videoTitle: yt.latestVideoTitle || undefined,
    }))
    .filter(img => img.url);

  return {
    strategy: "dynamic",
    images,
  };
}

/**
 * Get a single dramatic hero image
 * Strategy: "hero" - Single high-quality video thumbnail as dramatic background
 */
export async function getHeroFrame(): Promise<AchievementImagery> {
  const randomYoutuber = await db
    .select({
      name: youtubers.name,
      thumbnailUrl: youtubers.thumbnailUrl,
      latestVideoThumbnail: youtubers.latestVideoThumbnail,
      latestVideoTitle: youtubers.latestVideoTitle,
    })
    .from(youtubers)
    .where(sql`${youtubers.latestVideoThumbnail} IS NOT NULL`)
    .orderBy(sql`RANDOM()`)
    .limit(1);

  if (randomYoutuber.length === 0) {
    return {
      strategy: "hero",
      images: [],
    };
  }

  const yt = randomYoutuber[0];
  const heroImage = {
    url: yt.latestVideoThumbnail || yt.thumbnailUrl || "",
    channelName: yt.name,
    videoTitle: yt.latestVideoTitle || undefined,
  };

  return {
    strategy: "hero",
    images: [],
    heroImage: heroImage.url ? heroImage : undefined,
  };
}

/**
 * Main function to get imagery for an achievement based on its visual strategy
 */
export async function getAchievementImagery(
  achievement: Achievement,
  userId: string
): Promise<AchievementImagery> {
  const strategy = achievement.visualStrategy;

  switch (strategy) {
    case "category":
      if (achievement.categoryFilter) {
        return getCategoryThumbnails(achievement.categoryFilter);
      }
      // Fallback to dynamic
      return getDynamicPortfolioThumbnails(userId);

    case "specific":
      if (achievement.youtuberIds && achievement.youtuberIds.length > 0) {
        return getSpecificYouTubers(achievement.youtuberIds);
      }
      // Fallback to category or dynamic
      return achievement.categoryFilter
        ? getCategoryThumbnails(achievement.categoryFilter)
        : getDynamicPortfolioThumbnails(userId);

    case "dynamic":
      return getDynamicPortfolioThumbnails(userId);

    case "hero":
      return getHeroFrame();

    default:
      // Default fallback: hero image
      return getHeroFrame();
  }
}
