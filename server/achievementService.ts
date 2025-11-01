import { db } from "./db";
import { users, achievements, userAchievements, transactions, portfolioHoldings, youtubers } from "@shared/schema";
import { eq, and, sql, desc, count, gte } from "drizzle-orm";

export interface AchievementUnlockResult {
  unlocked: string[]; // Achievement IDs that were unlocked
  ubitsEarned: number; // Total ubits earned from new achievements
}

export async function checkAndUnlockAchievements(
  userId: string,
  triggerType: 'trade' | 'login' | 'portfolio_check'
): Promise<AchievementUnlockResult> {
  const result: AchievementUnlockResult = {
    unlocked: [],
    ubitsEarned: 0,
  };

  // Get user's existing achievements
  const existingAchievements = await db
    .select({ achievementId: userAchievements.achievementId })
    .from(userAchievements)
    .where(eq(userAchievements.userId, userId));

  const existingIds = new Set(existingAchievements.map(a => a.achievementId));

  // Get all achievements
  const allAchievements = await db.select().from(achievements);

  // Get user data
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) return result;

  const userData = user[0];

  // Get user's transactions
  const userTransactions = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt));

  // Get user's portfolio
  const userHoldings = await db
    .select({
      holding: portfolioHoldings,
      youtuber: youtubers,
    })
    .from(portfolioHoldings)
    .leftJoin(youtubers, eq(portfolioHoldings.youtuberId, youtubers.id))
    .where(eq(portfolioHoldings.userId, userId));

  // Check each achievement
  for (const achievement of allAchievements) {
    // Skip if already unlocked
    if (existingIds.has(achievement.id)) continue;

    let shouldUnlock = false;

    // Check achievement conditions
    switch (achievement.id) {
      // Trading Activity
      case 'first_trade':
        shouldUnlock = userTransactions.length >= 1;
        break;

      case '10_trades':
        shouldUnlock = userData.totalTradesCount >= 10;
        break;

      case '50_trades':
        shouldUnlock = userData.totalTradesCount >= 50;
        break;

      case 'the_grinder':
        shouldUnlock = userData.totalTradesCount >= 100;
        break;

      case 'the_professional':
        shouldUnlock = userData.totalTradesCount >= 500;
        break;

      case 'day_trader':
        shouldUnlock = await checkDayTrader(userId);
        break;

      case 'power_hour':
        shouldUnlock = await checkPowerHour(userId);
        break;

      case 'speed_demon':
        shouldUnlock = await checkSpeedDemon(userId);
        break;

      case 'big_spender':
        shouldUnlock = userTransactions.some(t => t.totalAmount >= 100000);
        break;

      // Portfolio Achievements
      case 'diversification_master':
        shouldUnlock = userHoldings.length >= 10;
        break;

      case 'market_maker':
        shouldUnlock = userHoldings.length >= 20;
        break;

      case 'gaming_guru':
        shouldUnlock = userHoldings.filter(h => h.youtuber?.category === 'Gaming').length >= 5;
        break;

      case 'tech_titan':
        shouldUnlock = userHoldings.filter(h => h.youtuber?.category === 'Tech').length >= 5;
        break;

      case 'music_mogul':
        shouldUnlock = userHoldings.filter(h => h.youtuber?.category === 'Music').length >= 5;
        break;

      case 'fitness_fanatic':
        shouldUnlock = userHoldings.filter(h => h.youtuber?.category === 'Fitness').length >= 5;
        break;

      case 'comedy_collector':
        shouldUnlock = userHoldings.filter(h => ['Comedy', 'Entertainment'].includes(h.youtuber?.category || '')).length >= 5;
        break;

      case 'the_influencer':
        shouldUnlock = userHoldings.some(h => (h.youtuber?.subscriberCount || 0) >= 10000000);
        break;

      case 'small_cap_specialist':
        shouldUnlock = userHoldings.filter(h => (h.youtuber?.subscriberCount || 0) < 1000000).length >= 5;
        break;

      case 'category_connoisseur':
        const categories = new Set(userHoldings.map(h => h.youtuber?.category).filter(Boolean));
        shouldUnlock = categories.size >= 10;
        break;

      case 'whale_watcher':
        shouldUnlock = userHoldings.some(h => h.holding.shares >= (h.youtuber?.totalShares || 10000000) * 0.01);
        break;

      case 'portfolio_king':
        const portfolioValue = userHoldings.reduce((sum, h) => 
          sum + (h.holding.shares * (h.youtuber?.currentPrice || 0)), 0);
        shouldUnlock = portfolioValue >= 10000000;
        break;

      // Streak Achievements
      case 'week_streak':
        shouldUnlock = userData.dailyBonusStreak >= 7;
        break;

      case 'month_streak':
        shouldUnlock = userData.dailyBonusStreak >= 30;
        break;

      case 'century_club':
        shouldUnlock = userData.dailyBonusStreak >= 100;
        break;

      case 'unstoppable':
        shouldUnlock = userData.dailyBonusStreak >= 365;
        break;

      // Special Achievements
      case 'night_owl':
        shouldUnlock = await checkNightOwl(userId);
        break;

      case 'early_bird_special':
        shouldUnlock = await checkEarlyBird(userId);
        break;

      case 'first_blood':
        shouldUnlock = await checkFirstProfit(userId);
        break;

      case 'the_collector':
        shouldUnlock = existingIds.size >= 25;
        break;

      // Add more achievement checks as needed
      default:
        // For achievements not yet implemented, skip
        continue;
    }

    // Unlock achievement if conditions met
    if (shouldUnlock) {
      await db.insert(userAchievements).values({
        userId,
        achievementId: achievement.id,
      });

      // Award ubits
      if (achievement.ubitReward > 0) {
        await db
          .update(users)
          .set({ ubits: sql`${users.ubits} + ${achievement.ubitReward}` })
          .where(eq(users.id, userId));
      }

      result.unlocked.push(achievement.id);
      result.ubitsEarned += achievement.ubitReward;
    }
  }

  return result;
}

// Helper functions for complex achievement checks

async function checkDayTrader(userId: string): Promise<boolean> {
  // Check if user made 5+ trades in a single day
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tradesCount = await db
    .select({ count: count() })
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      gte(transactions.createdAt, today)
    ));

  return (tradesCount[0]?.count || 0) >= 5;
}

async function checkPowerHour(userId: string): Promise<boolean> {
  // Check if user made 3 trades within 60 minutes
  const recentTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(10);

  for (let i = 0; i <= recentTrades.length - 3; i++) {
    const firstTrade = new Date(recentTrades[i].createdAt!).getTime();
    const thirdTrade = new Date(recentTrades[i + 2].createdAt!).getTime();
    const diff = (firstTrade - thirdTrade) / 1000 / 60; // minutes

    if (diff <= 60) return true;
  }

  return false;
}

async function checkSpeedDemon(userId: string): Promise<boolean> {
  // Check if user made 10 trades within 10 minutes
  const recentTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(15);

  if (recentTrades.length < 10) return false;

  const firstTrade = new Date(recentTrades[0].createdAt!).getTime();
  const tenthTrade = new Date(recentTrades[9].createdAt!).getTime();
  const diff = (firstTrade - tenthTrade) / 1000 / 60; // minutes

  return diff <= 10;
}

async function checkNightOwl(userId: string): Promise<boolean> {
  // Check if user made a trade between midnight and 5 AM
  const recentTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(1);

  if (!recentTrades.length) return false;

  const tradeDate = new Date(recentTrades[0].createdAt!);
  const hour = tradeDate.getHours();

  return hour >= 0 && hour < 5;
}

async function checkEarlyBird(userId: string): Promise<boolean> {
  // Check if user made a trade between 5 AM and 8 AM
  const recentTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt))
    .limit(1);

  if (!recentTrades.length) return false;

  const tradeDate = new Date(recentTrades[0].createdAt!);
  const hour = tradeDate.getHours();

  return hour >= 5 && hour < 8;
}

async function checkFirstProfit(userId: string): Promise<boolean> {
  // Check if user has any profitable trade
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId));

  // Group by YouTuber to calculate profit/loss
  const tradesByYoutuber = new Map<string, typeof userTrades>();
  for (const trade of userTrades) {
    if (!tradesByYoutuber.has(trade.youtuberId)) {
      tradesByYoutuber.set(trade.youtuberId, []);
    }
    tradesByYoutuber.get(trade.youtuberId)!.push(trade);
  }

  // Check each YouTuber for profit
  for (const [, trades] of Array.from(tradesByYoutuber.entries())) {
    let totalCost = 0;
    let totalRevenue = 0;

    for (const trade of trades) {
      if (trade.type === 'buy') {
        totalCost += trade.totalAmount;
      } else {
        totalRevenue += trade.totalAmount;
      }
    }

    if (totalRevenue > totalCost) return true;
  }

  return false;
}
