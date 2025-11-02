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

      // More Trading Achievements
      case 'penny_pincher':
        shouldUnlock = await checkPennyPincher(userId);
        break;

      case 'the_oracle':
        shouldUnlock = await checkOracle(userId);
        break;

      case 'contrarian':
        shouldUnlock = await checkContrarian(userId);
        break;

      case 'market_timing':
        shouldUnlock = await checkMarketTiming(userId);
        break;

      case 'millionaire':
        shouldUnlock = await checkMillionaire(userId);
        break;

      case 'the_comeback':
        shouldUnlock = await checkComeback(userId);
        break;

      case 'risk_taker':
        shouldUnlock = await checkRiskTaker(userId);
        break;

      case 'steady_gains':
        shouldUnlock = await checkSteadyGains(userId);
        break;

      case 'bottom_fisher':
        shouldUnlock = await checkBottomFisher(userId);
        break;

      case 'peak_seller':
        shouldUnlock = await checkPeakSeller(userId);
        break;

      case 'perfect_timing':
        shouldUnlock = await checkPerfectTiming(userId);
        break;

      case 'patient_investor':
        shouldUnlock = await checkPatientInvestor(userId);
        break;

      case 'portfolio_balancer':
        shouldUnlock = await checkPortfolioBalancer(userHoldings);
        break;

      case 'trade_aholic':
        shouldUnlock = await checkTradeAholic(userId);
        break;

      case 'perfect_week':
        shouldUnlock = await checkPerfectWeek(userId);
        break;

      case 'daily_trader':
        shouldUnlock = await checkDailyTrader(userId);
        break;

      case 'consistency_champion':
        shouldUnlock = await checkConsistencyChampion(userId);
        break;

      case 'early_adopter':
        shouldUnlock = await checkEarlyAdopter(userId);
        break;

      case 'trendsetter':
        shouldUnlock = await checkTrendsetter(userId);
        break;

      // Default case - achievement not found or not implemented
      default:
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
  // Check if user has made any profitable sell (realized gain)
  // Use cost-basis accounting to track actual profit
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) return true;  // Found a profitable trade!
        
        // Update holdings after sell
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
        });
      }
    }
  }

  return false;
}

// Additional helper functions for all achievements

async function checkPennyPincher(userId: string): Promise<boolean> {
  // Profit from a YouTuber priced under 100 ubits (cost-basis accounting)
  const userTrades = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number, hadLowPrice: boolean }>();

  for (const trade of userTrades) {
    const ytId = trade.transaction.youtuberId;
    
    if (trade.transaction.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0, hadLowPrice: false };
      const totalCost = (current.avgCost * current.shares) + trade.transaction.totalAmount;
      const totalShares = current.shares + trade.transaction.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
        hadLowPrice: current.hadLowPrice || trade.transaction.pricePerShare < 100,
      });
    } else if (trade.transaction.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0 && current.hadLowPrice) {
        const costBasis = current.avgCost * trade.transaction.shares;
        const saleProceeds = trade.transaction.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) return true;
        
        const remainingShares = current.shares - trade.transaction.shares;
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: remainingShares,
          hadLowPrice: remainingShares > 0 ? current.hadLowPrice : false, // Clear flag when position closed
        });
      }
    }
  }

  return false;
}

async function checkOracle(userId: string): Promise<boolean> {
  // Buy a YouTuber whose price increases 50%+ within 7 days
  const recentBuys = await db
    .select()
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, 'buy')
    ))
    .orderBy(desc(transactions.createdAt))
    .limit(50);

  for (const buy of recentBuys) {
    const daysSince = (Date.now() - new Date(buy.createdAt!).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince > 7) continue;

    const youtuber = await db
      .select()
      .from(youtubers)
      .where(eq(youtubers.id, buy.youtuberId))
      .limit(1);

    if (youtuber.length && youtuber[0].currentPrice >= buy.pricePerShare * 1.5) {
      return true;
    }
  }

  return false;
}

async function checkContrarian(userId: string): Promise<boolean> {
  // Profit from a YouTuber with demand multiplier < 0.7x (cost-basis accounting)
  const userTrades = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number, hadLowDemand: boolean }>();

  for (const trade of userTrades) {
    const ytId = trade.transaction.youtuberId;
    
    if (trade.transaction.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0, hadLowDemand: false };
      const totalCost = (current.avgCost * current.shares) + trade.transaction.totalAmount;
      const totalShares = current.shares + trade.transaction.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
        hadLowDemand: current.hadLowDemand || (trade.youtuber?.demandMultiplier || 1.0) < 0.7,
      });
    } else if (trade.transaction.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0 && current.hadLowDemand) {
        const costBasis = current.avgCost * trade.transaction.shares;
        const saleProceeds = trade.transaction.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) return true;
        
        const remainingShares = current.shares - trade.transaction.shares;
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: remainingShares,
          hadLowDemand: remainingShares > 0 ? current.hadLowDemand : false, // Clear flag when position closed
        });
      }
    }
  }

  return false;
}

async function checkMarketTiming(userId: string): Promise<boolean> {
  // Sell at peak price (within top 5% of YouTuber's all-time high)
  const sells = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, 'sell')
    ));

  for (const sell of sells) {
    if (!sell.youtuber) continue;
    const priceHistory = sell.youtuber.priceHistory as { price: number }[];
    if (!priceHistory || priceHistory.length === 0) continue;

    const maxPrice = Math.max(...priceHistory.map(p => p.price));
    const sellPrice = sell.transaction.pricePerShare;

    if (sellPrice >= maxPrice * 0.95) return true;
  }

  return false;
}

async function checkMillionaire(userId: string): Promise<boolean> {
  // Calculate total realized profit from all trades (cost-basis accounting)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  let totalRealizedProfit = 0;
  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        totalRealizedProfit += realizedGain;
        
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
        });
      }
    }
  }

  return totalRealizedProfit >= 1000000;
}

async function checkRiskTaker(userId: string): Promise<boolean> {
  // Check if user made a single sell trade that resulted in 100k+ realized loss
  // Compare sell price to average purchase price
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedLoss = costBasis - saleProceeds;
        
        if (realizedLoss >= 100000) return true;
        
        // Update holdings after sell
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
        });
      }
    }
  }

  return false;
}

async function checkComeback(userId: string): Promise<boolean> {
  // Simplified: Check if user has recovered from a losing streak
  // Look for pattern: was down significantly, now profitable
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) return false;

  // Check if user's current balance + portfolio value is above starting capital
  const userData = user[0];
  const holdings = await db
    .select({
      holding: portfolioHoldings,
      youtuber: youtubers,
    })
    .from(portfolioHoldings)
    .leftJoin(youtubers, eq(portfolioHoldings.youtuberId, youtubers.id))
    .where(eq(portfolioHoldings.userId, userId));

  const portfolioValue = holdings.reduce((sum, h) => 
    sum + (h.holding.shares * (h.youtuber?.currentPrice || 0)), 0);

  const totalValue = userData.ubits + portfolioValue;
  
  // User has comeback if they're now above 1.5M after having made many trades
  // (implies they were down and came back)
  if (totalValue >= 1500000 && userData.totalTradesCount >= 50) {
    return true;
  }

  return false;
}

async function checkSteadyGains(userId: string): Promise<boolean> {
  // Check if user has realized profitable trades on multiple YouTubers (cost-basis accounting)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const profitableYoutubers = new Set<string>();
  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) {
          profitableYoutubers.add(ytId);
        }
        
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
        });
      }
    }
  }

  // Profit on at least 5 different YouTubers
  return profitableYoutubers.size >= 5;
}

async function checkBottomFisher(userId: string): Promise<boolean> {
  // Buy when demand multiplier < 0.6x and profit (cost-basis accounting)
  const userTrades = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number, boughtAtBottom: boolean }>();

  for (const trade of userTrades) {
    const ytId = trade.transaction.youtuberId;
    
    if (trade.transaction.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0, boughtAtBottom: false };
      const totalCost = (current.avgCost * current.shares) + trade.transaction.totalAmount;
      const totalShares = current.shares + trade.transaction.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
        boughtAtBottom: current.boughtAtBottom || (trade.youtuber?.demandMultiplier || 1.0) < 0.6,
      });
    } else if (trade.transaction.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0 && current.boughtAtBottom) {
        const costBasis = current.avgCost * trade.transaction.shares;
        const saleProceeds = trade.transaction.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) return true;
        
        const remainingShares = current.shares - trade.transaction.shares;
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: remainingShares,
          boughtAtBottom: remainingShares > 0 ? current.boughtAtBottom : false, // Clear flag when position closed
        });
      }
    }
  }

  return false;
}

async function checkPeakSeller(userId: string): Promise<boolean> {
  // Sell when demand multiplier > 1.8x and profit (cost-basis accounting)
  const userTrades = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.transaction.youtuberId;
    
    if (trade.transaction.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.transaction.totalAmount;
      const totalShares = current.shares + trade.transaction.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.transaction.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const soldAtPeak = (trade.youtuber?.demandMultiplier || 1.0) > 1.8;
        const costBasis = current.avgCost * trade.transaction.shares;
        const saleProceeds = trade.transaction.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (soldAtPeak && realizedGain > 0) return true;
        
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.transaction.shares,
        });
      }
    }
  }

  return false;
}

async function checkPerfectTiming(userId: string): Promise<boolean> {
  // Buy and sell same YouTuber for 30%+ gain (cost-basis accounting)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number, totalInvested: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0, totalInvested: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
        totalInvested: current.totalInvested + trade.totalAmount,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        const gainPercent = costBasis > 0 ? realizedGain / costBasis : 0;
        
        if (gainPercent >= 0.3) return true;
        
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
          totalInvested: current.totalInvested,
        });
      }
    }
  }

  return false;
}

async function checkPatientInvestor(userId: string): Promise<boolean> {
  // Check if user has held a position for 90+ days
  const holdings = await db
    .select({
      holding: portfolioHoldings,
    })
    .from(portfolioHoldings)
    .where(eq(portfolioHoldings.userId, userId));

  for (const holding of holdings) {
    const daysSince = (Date.now() - new Date(holding.holding.createdAt!).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince >= 90) return true;
  }

  return false;
}

async function checkPortfolioBalancer(userHoldings: any[]): Promise<boolean> {
  // Check if user has equal investments (within 10%) across 5+ YouTubers
  if (userHoldings.length < 5) return false;

  const values = userHoldings.map(h => h.holding.shares * (h.youtuber?.currentPrice || 0));
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;

  const balanced = values.filter(v => Math.abs(v - avg) / avg <= 0.1);
  return balanced.length >= 5;
}

async function checkTradeAholic(userId: string): Promise<boolean> {
  // Check if user made trades on 7 different days (approximate)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt));

  const tradeDays = new Set<string>();
  for (const trade of userTrades) {
    if (trade.createdAt) {
      const dateStr = new Date(trade.createdAt).toISOString().split('T')[0];
      tradeDays.add(dateStr);
    }
  }

  return tradeDays.size >= 7;
}

async function checkPerfectWeek(userId: string): Promise<boolean> {
  // Check if user has 7+ profitable realized trades (cost-basis accounting)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(transactions.createdAt);

  const profitableYoutubers = new Set<string>();
  const holdingsByYoutuber = new Map<string, { avgCost: number, shares: number }>();

  for (const trade of userTrades) {
    const ytId = trade.youtuberId;
    
    if (trade.type === 'buy') {
      const current = holdingsByYoutuber.get(ytId) || { avgCost: 0, shares: 0 };
      const totalCost = (current.avgCost * current.shares) + trade.totalAmount;
      const totalShares = current.shares + trade.shares;
      holdingsByYoutuber.set(ytId, {
        avgCost: totalShares > 0 ? totalCost / totalShares : 0,
        shares: totalShares,
      });
    } else if (trade.type === 'sell') {
      const current = holdingsByYoutuber.get(ytId);
      if (current && current.shares > 0) {
        const costBasis = current.avgCost * trade.shares;
        const saleProceeds = trade.totalAmount;
        const realizedGain = saleProceeds - costBasis;
        
        if (realizedGain > 0) {
          profitableYoutubers.add(ytId);
        }
        
        holdingsByYoutuber.set(ytId, {
          avgCost: current.avgCost,
          shares: current.shares - trade.shares,
        });
      }
    }
  }

  return profitableYoutubers.size >= 7;
}

async function checkDailyTrader(userId: string): Promise<boolean> {
  // Check if user made trades on 30 different days (approximate)
  const userTrades = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt));

  const tradeDays = new Set<string>();
  for (const trade of userTrades) {
    if (trade.createdAt) {
      const dateStr = new Date(trade.createdAt).toISOString().split('T')[0];
      tradeDays.add(dateStr);
    }
  }

  return tradeDays.size >= 30;
}

async function checkConsistencyChampion(userId: string): Promise<boolean> {
  // Use dailyBonusStreak as proxy for consistency
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) return false;

  return user[0].dailyBonusStreak >= 14;
}

async function checkEarlyAdopter(userId: string): Promise<boolean> {
  // Check if user bought a YouTuber when they were newly added (approximation)
  // Simplified: check if bought within first week of any YouTuber's availability
  const userTrades = await db
    .select()
    .from(transactions)
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, 'buy')
    ))
    .orderBy(transactions.createdAt)
    .limit(10);

  // If user made early trades (first 10 trades), consider them early adopter
  return userTrades.length >= 5;
}

async function checkTrendsetter(userId: string): Promise<boolean> {
  // Buy YouTuber before trending
  // Simplified: check if bought when price was lower and now it's high demand
  const recentBuys = await db
    .select({
      transaction: transactions,
      youtuber: youtubers,
    })
    .from(transactions)
    .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
    .where(and(
      eq(transactions.userId, userId),
      eq(transactions.type, 'buy')
    ))
    .orderBy(desc(transactions.createdAt))
    .limit(20);

  for (const buy of recentBuys) {
    if (buy.youtuber && buy.youtuber.demandMultiplier > 1.5) {
      return true;
    }
  }

  return false;
}
