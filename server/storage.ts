// Reference: javascript_database and javascript_log_in_with_replit blueprints
import {
  users,
  youtubers,
  portfolioHoldings,
  transactions,
  achievements,
  userAchievements,
  ipos,
  ipoParticipations,
  type User,
  type UpsertUser,
  type Youtuber,
  type InsertYoutuber,
  type PortfolioHolding,
  type InsertPortfolioHolding,
  type Transaction,
  type InsertTransaction,
  type Achievement,
  type UserAchievement,
  type InsertUserAchievement,
  type Ipo,
  type InsertIpo,
  type IpoParticipation,
  type InsertIpoParticipation,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (Required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserUbits(userId: string, ubits: number): Promise<void>;
  updateDailyBonus(userId: string, streak: number): Promise<void>;
  incrementTradeCount(userId: string): Promise<void>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string, subscriptionStatus: string, subscriptionEndDate: Date): Promise<void>;
  updateUserSubscriptionStatus(userId: string, subscriptionStatus: string, subscriptionEndDate: Date): Promise<void>;
  addMonthlyUbits(userId: string, amount: number): Promise<void>;
  
  // YouTuber operations
  getAllYoutubers(): Promise<Youtuber[]>;
  getYoutuber(id: string): Promise<Youtuber | undefined>;
  createYoutuber(youtuber: InsertYoutuber): Promise<Youtuber>;
  updateYoutuberPrice(id: string, price: number, priceChange24h: number, priceHistory: { timestamp: number; price: number }[]): Promise<void>;
  updateYoutuberDemand(id: string, demandMultiplier: number, currentPrice: number): Promise<void>;
  applyTradingImpact(id: string, sharesTraded: number, totalShares: number): Promise<void>;
  
  // Portfolio operations
  getUserHoldings(userId: string): Promise<(PortfolioHolding & { youtuber: Youtuber })[]>;
  getHolding(userId: string, youtuberId: string): Promise<PortfolioHolding | undefined>;
  createOrUpdateHolding(userId: string, youtuberId: string, shares: number, avgPrice: number): Promise<void>;
  addBonusShares(userId: string, youtuberId: string, bonusShares: number): Promise<void>;
  
  // Transaction operations
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getUserTransactions(userId: string): Promise<(Transaction & { youtuber: Youtuber })[]>;
  getRecentTransactions(limit: number): Promise<(Transaction & { youtuber: Youtuber, user: User })[]>;
  getTopMovers(limit: number): Promise<Youtuber[]>;
  
  // Achievement operations
  getAllAchievements(): Promise<Achievement[]>;
  getAchievement(achievementId: string): Promise<Achievement | undefined>;
  getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]>;
  unlockAchievement(userId: string, achievementId: string): Promise<void>;
  
  // Leaderboard operations
  getLeaderboard(): Promise<any[]>;
  
  // IPO operations
  getAllIpos(): Promise<(Ipo & { youtuber: Youtuber })[]>;
  getIpo(id: string): Promise<(Ipo & { youtuber: Youtuber }) | undefined>;
  createIpo(ipo: InsertIpo): Promise<Ipo>;
  participateInIpo(participation: InsertIpoParticipation): Promise<void>;
  getUserIpoParticipations(userId: string): Promise<(IpoParticipation & { ipo: Ipo & { youtuber: Youtuber } })[]>;
  updateIpoStatus(id: string, status: string, sharesSold: number): Promise<void>;
  
  // Account reset operations
  resetUserAccount(userId: string): Promise<void>;
  
  // Admin operations
  getSystemStats(): Promise<{
    totalUsers: number;
    totalYoutubers: number;
    totalTransactions: number;
    totalAchievements: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Use atomic INSERT ... ON CONFLICT to prevent race conditions
    // The ID from Replit Auth is the stable identifier across sessions
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserUbits(userId: string, ubits: number): Promise<void> {
    await db
      .update(users)
      .set({ ubits, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  async updateDailyBonus(userId: string, streak: number): Promise<void> {
    await db
      .update(users)
      .set({
        lastDailyBonus: new Date(),
        dailyBonusStreak: streak,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async incrementTradeCount(userId: string): Promise<void> {
    await db
      .update(users)
      .set({
        totalTradesCount: sql`${users.totalTradesCount} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId: string, subscriptionStatus: string, subscriptionEndDate: Date): Promise<void> {
    await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        subscriptionStatus,
        subscriptionEndDate,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateUserSubscriptionStatus(userId: string, subscriptionStatus: string, subscriptionEndDate: Date): Promise<void> {
    await db
      .update(users)
      .set({
        subscriptionStatus,
        subscriptionEndDate,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async addMonthlyUbits(userId: string, amount: number): Promise<void> {
    await db
      .update(users)
      .set({
        ubits: sql`${users.ubits} + ${amount}`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // YouTuber operations
  async getAllYoutubers(): Promise<Youtuber[]> {
    return await db.select().from(youtubers).orderBy(desc(youtubers.subscriberCount));
  }

  async getYoutuber(id: string): Promise<Youtuber | undefined> {
    const [youtuber] = await db.select().from(youtubers).where(eq(youtubers.id, id));
    return youtuber;
  }

  async createYoutuber(youtuberData: InsertYoutuber): Promise<Youtuber> {
    const [youtuber] = await db
      .insert(youtubers)
      .values(youtuberData)
      .returning();
    return youtuber;
  }

  async updateYoutuberPrice(id: string, price: number, priceChange24h: number, priceHistory: { timestamp: number; price: number }[]): Promise<void> {
    await db
      .update(youtubers)
      .set({
        currentPrice: price,
        priceChange24h,
        priceHistory,
        updatedAt: new Date(),
      })
      .where(eq(youtubers.id, id));
  }

  async updateYoutuberDemand(id: string, demandMultiplier: number, currentPrice: number): Promise<void> {
    await db
      .update(youtubers)
      .set({
        demandMultiplier,
        currentPrice,
        updatedAt: new Date(),
      })
      .where(eq(youtubers.id, id));
  }

  async applyTradingImpact(id: string, sharesTraded: number, totalShares: number): Promise<void> {
    // Atomic update with row locking to prevent concurrent trade race conditions
    const tradePercentage = Math.abs(sharesTraded) / totalShares;
    const impactFactor = 0.5;
    const priceImpact = tradePercentage * impactFactor;
    const direction = sharesTraded > 0 ? 1 : -1;
    const delta = priceImpact * direction;

    // Lock the row during SELECT, compute new multiplier once, then UPDATE
    // FOR UPDATE ensures row is locked before reading, preventing lost updates
    await db.execute(sql`
      WITH locked_row AS (
        SELECT 
          id,
          base_price,
          demand_multiplier
        FROM ${youtubers}
        WHERE id = ${id}
        FOR UPDATE
      ),
      new_values AS (
        SELECT
          id,
          base_price,
          GREATEST(0.5, LEAST(2.0, demand_multiplier + ${delta})) as new_multiplier
        FROM locked_row
      )
      UPDATE ${youtubers}
      SET 
        demand_multiplier = new_values.new_multiplier,
        current_price = new_values.base_price * new_values.new_multiplier,
        updated_at = NOW()
      FROM new_values
      WHERE ${youtubers}.id = new_values.id
    `);
  }

  // Portfolio operations
  async getUserHoldings(userId: string): Promise<(PortfolioHolding & { youtuber: Youtuber })[]> {
    const holdings = await db
      .select()
      .from(portfolioHoldings)
      .leftJoin(youtubers, eq(portfolioHoldings.youtuberId, youtubers.id))
      .where(eq(portfolioHoldings.userId, userId));

    return holdings.map(h => ({
      ...h.portfolio_holdings,
      youtuber: h.youtubers!,
    }));
  }

  async getHolding(userId: string, youtuberId: string): Promise<PortfolioHolding | undefined> {
    const [holding] = await db
      .select()
      .from(portfolioHoldings)
      .where(
        and(
          eq(portfolioHoldings.userId, userId),
          eq(portfolioHoldings.youtuberId, youtuberId)
        )
      );
    return holding;
  }

  async createOrUpdateHolding(userId: string, youtuberId: string, shares: number, avgPrice: number): Promise<void> {
    const existing = await this.getHolding(userId, youtuberId);

    if (existing) {
      const newShares = existing.shares + shares;
      if (newShares <= 0) {
        // Delete holding if shares go to zero or negative
        await db
          .delete(portfolioHoldings)
          .where(
            and(
              eq(portfolioHoldings.userId, userId),
              eq(portfolioHoldings.youtuberId, youtuberId)
            )
          );
      } else {
        // Update existing holding
        const newAvgPrice = ((existing.shares * existing.averagePurchasePrice) + (shares * avgPrice)) / newShares;
        await db
          .update(portfolioHoldings)
          .set({
            shares: newShares,
            averagePurchasePrice: shares > 0 ? newAvgPrice : existing.averagePurchasePrice,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(portfolioHoldings.userId, userId),
              eq(portfolioHoldings.youtuberId, youtuberId)
            )
          );
      }
    } else if (shares > 0) {
      // Create new holding
      await db
        .insert(portfolioHoldings)
        .values({
          userId,
          youtuberId,
          shares,
          averagePurchasePrice: avgPrice,
        });
    }
  }

  // Add bonus shares without affecting cost basis
  async addBonusShares(userId: string, youtuberId: string, bonusShares: number): Promise<void> {
    const existing = await this.getHolding(userId, youtuberId);
    
    if (existing) {
      // Add bonus shares without changing average purchase price
      await db
        .update(portfolioHoldings)
        .set({
          shares: existing.shares + bonusShares,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(portfolioHoldings.userId, userId),
            eq(portfolioHoldings.youtuberId, youtuberId)
          )
        );
    } else {
      // If no holding exists, create one with zero cost basis
      await db
        .insert(portfolioHoldings)
        .values({
          userId,
          youtuberId,
          shares: bonusShares,
          averagePurchasePrice: 0,
        });
    }
  }

  // Transaction operations
  async createTransaction(transactionData: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db
      .insert(transactions)
      .values(transactionData)
      .returning();
    return transaction;
  }

  async getUserTransactions(userId: string): Promise<(Transaction & { youtuber: Youtuber })[]> {
    const txs = await db
      .select()
      .from(transactions)
      .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));

    return txs.map(tx => ({
      ...tx.transactions,
      youtuber: tx.youtubers!,
    }));
  }

  async getRecentTransactions(limit: number): Promise<(Transaction & { youtuber: Youtuber, user: User })[]> {
    const txs = await db
      .select()
      .from(transactions)
      .leftJoin(youtubers, eq(transactions.youtuberId, youtubers.id))
      .leftJoin(users, eq(transactions.userId, users.id))
      .orderBy(desc(transactions.createdAt))
      .limit(limit);

    return txs.map(tx => ({
      ...tx.transactions,
      youtuber: tx.youtubers!,
      user: tx.users!,
    }));
  }

  async getTopMovers(limit: number): Promise<Youtuber[]> {
    // Get YouTubers sorted by absolute price change (biggest movers first)
    const movers = await db
      .select()
      .from(youtubers)
      .orderBy(desc(sql`ABS(${youtubers.priceChange24h})`))
      .limit(limit);
    
    return movers;
  }

  // Achievement operations
  async getAllAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getAchievement(achievementId: string): Promise<Achievement | undefined> {
    const result = await db.select().from(achievements).where(eq(achievements.id, achievementId)).limit(1);
    return result[0];
  }

  async getUserAchievements(userId: string): Promise<(UserAchievement & { achievement: Achievement })[]> {
    const userAchs = await db
      .select()
      .from(userAchievements)
      .leftJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, userId));

    return userAchs.map(ua => ({
      ...ua.user_achievements,
      achievement: ua.achievements!,
    }));
  }

  async unlockAchievement(userId: string, achievementId: string): Promise<void> {
    await db
      .insert(userAchievements)
      .values({ userId, achievementId })
      .onConflictDoNothing();
  }

  // Leaderboard operations
  async getLeaderboard(): Promise<any[]> {
    const allUsers = await db.select().from(users);
    
    const leaderboardData = await Promise.all(
      allUsers.map(async (user) => {
        const holdings = await this.getUserHoldings(user.id);
        const portfolioValue = user.ubits + holdings.reduce((sum, h) => sum + (h.shares * h.youtuber.currentPrice), 0);
        const portfolioChange = holdings.length > 0
          ? holdings.reduce((sum, h) => sum + h.youtuber.priceChange24h, 0) / holdings.length
          : 0;

        return {
          userId: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          profileImageUrl: user.profileImageUrl,
          portfolioValue,
          portfolioChange,
          totalAssets: holdings.length,
        };
      })
    );

    return leaderboardData.sort((a, b) => b.portfolioValue - a.portfolioValue);
  }

  // IPO operations
  async getAllIpos(): Promise<(Ipo & { youtuber: Youtuber })[]> {
    const allIpos = await db
      .select()
      .from(ipos)
      .leftJoin(youtubers, eq(ipos.youtuberId, youtubers.id))
      .orderBy(desc(ipos.launchDate));

    return allIpos.map(row => ({
      ...row.ipos,
      youtuber: row.youtubers!,
    }));
  }

  async getIpo(id: string): Promise<(Ipo & { youtuber: Youtuber }) | undefined> {
    const [result] = await db
      .select()
      .from(ipos)
      .leftJoin(youtubers, eq(ipos.youtuberId, youtubers.id))
      .where(eq(ipos.id, id));

    if (!result) return undefined;

    return {
      ...result.ipos,
      youtuber: result.youtubers!,
    };
  }

  async createIpo(ipoData: InsertIpo): Promise<Ipo> {
    const [ipo] = await db.insert(ipos).values(ipoData).returning();
    return ipo;
  }

  async participateInIpo(participation: InsertIpoParticipation): Promise<void> {
    await db.insert(ipoParticipations).values(participation);
  }

  async getUserIpoParticipations(userId: string): Promise<(IpoParticipation & { ipo: Ipo & { youtuber: Youtuber } })[]> {
    const participations = await db
      .select()
      .from(ipoParticipations)
      .leftJoin(ipos, eq(ipoParticipations.ipoId, ipos.id))
      .leftJoin(youtubers, eq(ipos.youtuberId, youtubers.id))
      .where(eq(ipoParticipations.userId, userId));

    return participations.map(row => ({
      ...row.ipo_participations,
      ipo: {
        ...row.ipos!,
        youtuber: row.youtubers!,
      },
    }));
  }

  async updateIpoStatus(id: string, status: string, sharesSold: number): Promise<void> {
    await db
      .update(ipos)
      .set({ status, sharesSold, updatedAt: new Date() })
      .where(eq(ipos.id, id));
  }

  // Account reset operations
  async resetUserAccount(userId: string): Promise<void> {
    const STARTING_CAPITAL = 1000000;
    
    // Delete all portfolio holdings
    await db.delete(portfolioHoldings).where(eq(portfolioHoldings.userId, userId));
    
    // Delete all transactions
    await db.delete(transactions).where(eq(transactions.userId, userId));
    
    // Delete all user achievements
    await db.delete(userAchievements).where(eq(userAchievements.userId, userId));
    
    // Delete IPO participations
    await db.delete(ipoParticipations).where(eq(ipoParticipations.userId, userId));
    
    // Reset user stats to initial values
    await db
      .update(users)
      .set({
        ubits: STARTING_CAPITAL,
        totalTradesCount: 0,
        dailyBonusStreak: 0,
        lastDailyBonus: null,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }
  
  // Admin operations
  async getSystemStats(): Promise<{
    totalUsers: number;
    totalYoutubers: number;
    totalTransactions: number;
    totalAchievements: number;
  }> {
    const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
    const [youtuberCount] = await db.select({ count: sql<number>`count(*)::int` }).from(youtubers);
    const [transactionCount] = await db.select({ count: sql<number>`count(*)::int` }).from(transactions);
    const [achievementCount] = await db.select({ count: sql<number>`count(*)::int` }).from(achievements);
    
    return {
      totalUsers: userCount.count || 0,
      totalYoutubers: youtuberCount.count || 0,
      totalTransactions: transactionCount.count || 0,
      totalAchievements: achievementCount.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
