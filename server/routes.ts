// Reference: javascript_log_in_with_replit blueprint
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { updateAllPrices } from "./priceUpdateJob";
import { checkAndUnlockAchievements } from "./achievementService";
import { getAchievementImagery } from "./achievementImageService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // YouTuber routes
  app.get("/api/youtubers", isAuthenticated, async (req, res) => {
    try {
      const youtubers = await storage.getAllYoutubers();
      res.json(youtubers);
    } catch (error) {
      console.error("Error fetching YouTubers:", error);
      res.status(500).json({ message: "Failed to fetch YouTubers" });
    }
  });

  app.get("/api/youtubers/:id", isAuthenticated, async (req, res) => {
    try {
      const youtuber = await storage.getYoutuber(req.params.id);
      if (!youtuber) {
        return res.status(404).json({ message: "YouTuber not found" });
      }
      res.json(youtuber);
    } catch (error) {
      console.error("Error fetching YouTuber:", error);
      res.status(500).json({ message: "Failed to fetch YouTuber" });
    }
  });

  // Trade route
  app.post("/api/youtubers/:id/trade", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const youtuberId = req.params.id;
      const { type, shares } = req.body;

      if (!type || !shares || shares <= 0) {
        return res.status(400).json({ message: "Invalid trade parameters" });
      }

      const user = await storage.getUser(userId);
      const youtuber = await storage.getYoutuber(youtuberId);

      if (!user || !youtuber) {
        return res.status(404).json({ message: "User or YouTuber not found" });
      }

      // Round total cost to nearest integer to avoid decimal ubits
      const totalCost = Math.round(shares * youtuber.currentPrice);

      if (type === "buy") {
        // Check if user has enough Ubits
        if (user.ubits < totalCost) {
          return res.status(400).json({ message: "Insufficient Ubits" });
        }

        // Deduct Ubits
        await storage.updateUserUbits(userId, user.ubits - totalCost);

        // Update holdings
        await storage.createOrUpdateHolding(userId, youtuberId, shares, youtuber.currentPrice);

        // Create transaction
        await storage.createTransaction({
          userId,
          youtuberId,
          type: "buy",
          shares,
          pricePerShare: youtuber.currentPrice,
          totalAmount: totalCost,
        });

        // Update trade count
        await storage.incrementTradeCount(userId);

      } else if (type === "sell") {
        // Check if user has enough shares
        const holding = await storage.getHolding(userId, youtuberId);
        if (!holding || holding.shares < shares) {
          return res.status(400).json({ message: "Insufficient shares" });
        }

        // Add Ubits
        await storage.updateUserUbits(userId, user.ubits + totalCost);

        // Update holdings
        await storage.createOrUpdateHolding(userId, youtuberId, -shares, youtuber.currentPrice);

        // Create transaction
        await storage.createTransaction({
          userId,
          youtuberId,
          type: "sell",
          shares,
          pricePerShare: youtuber.currentPrice,
          totalAmount: totalCost,
        });

        // Update trade count
        await storage.incrementTradeCount(userId);
      }

      // Apply trading impact to demand multiplier atomically
      // Buys push price up, sells push price down
      const sharesTraded = type === "buy" ? shares : -shares;
      await storage.applyTradingImpact(youtuberId, sharesTraded, youtuber.totalShares);

      // Check for achievements after trade
      const achievementResult = await checkAndUnlockAchievements(userId, 'trade');

      res.json({ 
        message: "Trade successful",
        achievements: achievementResult.unlocked.length > 0 ? {
          newAchievements: achievementResult.unlocked,
          ubitsEarned: achievementResult.ubitsEarned
        } : undefined
      });
    } catch (error) {
      console.error("Error executing trade:", error);
      res.status(500).json({ message: "Failed to execute trade" });
    }
  });

  // Portfolio routes
  app.get("/api/portfolio", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const holdings = await storage.getUserHoldings(userId);
      res.json(holdings);
    } catch (error) {
      console.error("Error fetching portfolio:", error);
      res.status(500).json({ message: "Failed to fetch portfolio" });
    }
  });

  app.get("/api/portfolio/:youtuberId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const holding = await storage.getHolding(userId, req.params.youtuberId);
      res.json(holding || null);
    } catch (error) {
      console.error("Error fetching holding:", error);
      res.status(500).json({ message: "Failed to fetch holding" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getUserTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Recent activity feed (all users)
  app.get("/api/activity/recent", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const transactions = await storage.getRecentTransactions(limit);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // Top movers for ticker
  app.get("/api/market/top-movers", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const topMovers = await storage.getTopMovers(limit);
      res.json(topMovers);
    } catch (error) {
      console.error("Error fetching top movers:", error);
      res.status(500).json({ message: "Failed to fetch top movers" });
    }
  });

  // Daily bonus route
  app.post("/api/daily-bonus/claim", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if user can claim bonus
      const lastBonus = user.lastDailyBonus ? new Date(user.lastDailyBonus) : null;
      const now = new Date();
      
      if (lastBonus) {
        const timeSinceLastBonus = now.getTime() - lastBonus.getTime();
        if (timeSinceLastBonus < 24 * 60 * 60 * 1000) {
          return res.status(400).json({ message: "Daily bonus already claimed today" });
        }
      }

      // Calculate streak
      let newStreak = 1;
      if (lastBonus) {
        const daysSinceLastBonus = Math.floor((now.getTime() - lastBonus.getTime()) / (24 * 60 * 60 * 1000));
        if (daysSinceLastBonus === 1) {
          newStreak = (user.dailyBonusStreak || 0) + 1;
        }
      }

      // Calculate bonus amount (100-500 Ubits based on streak)
      const baseBonus = 100;
      const streakBonus = Math.min(newStreak * 20, 400);
      const bonusAmount = baseBonus + streakBonus;

      // Update user
      await storage.updateUserUbits(userId, user.ubits + bonusAmount);
      await storage.updateDailyBonus(userId, newStreak);

      // Check for streak-based achievements
      const achievementResult = await checkAndUnlockAchievements(userId, 'login');

      res.json({ 
        bonusAmount, 
        newStreak,
        achievements: achievementResult.unlocked.length > 0 ? {
          newAchievements: achievementResult.unlocked,
          ubitsEarned: achievementResult.ubitsEarned
        } : undefined
      });
    } catch (error) {
      console.error("Error claiming daily bonus:", error);
      res.status(500).json({ message: "Failed to claim daily bonus" });
    }
  });

  // Leaderboard route
  app.get("/api/leaderboard", isAuthenticated, async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Achievement routes
  app.get("/api/achievements", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const allAchievements = await storage.getAllAchievements();
      const userAchievements = await storage.getUserAchievements(userId);

      // Map achievements with unlock status
      const achievementsWithStatus = allAchievements.map(achievement => {
        const unlocked = userAchievements.find(ua => ua.achievementId === achievement.id);
        
        // Calculate progress for locked achievements
        let progress = 0;
        if (!unlocked && user) {
          if (achievement.id === "first_trade") {
            progress = user.totalTradesCount > 0 ? 1 : 0;
          } else if (achievement.id === "10_trades") {
            progress = Math.min(user.totalTradesCount, 10);
          } else if (achievement.id === "diamond_hands") {
            // Would need to check transaction dates
            progress = 0;
          }
        }

        return {
          ...achievement,
          unlockedAt: unlocked?.unlockedAt,
          progress,
        };
      });

      res.json(achievementsWithStatus);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Get achievement imagery
  app.get("/api/achievements/:id/imagery", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievementId = req.params.id;
      
      const achievement = await storage.getAchievement(achievementId);
      if (!achievement) {
        return res.status(404).json({ message: "Achievement not found" });
      }

      const imagery = await getAchievementImagery(achievement, userId);
      res.json(imagery);
    } catch (error) {
      console.error("Error fetching achievement imagery:", error);
      res.status(500).json({ message: "Failed to fetch achievement imagery" });
    }
  });

  // IPO routes
  app.get("/api/ipos", isAuthenticated, async (req, res) => {
    try {
      const allIpos = await storage.getAllIpos();
      res.json(allIpos);
    } catch (error) {
      console.error("Error fetching IPOs:", error);
      res.status(500).json({ message: "Failed to fetch IPOs" });
    }
  });

  app.get("/api/ipos/:id", isAuthenticated, async (req, res) => {
    try {
      const ipo = await storage.getIpo(req.params.id);
      if (!ipo) {
        return res.status(404).json({ message: "IPO not found" });
      }
      res.json(ipo);
    } catch (error) {
      console.error("Error fetching IPO:", error);
      res.status(500).json({ message: "Failed to fetch IPO" });
    }
  });

  app.post("/api/ipos/:id/participate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const ipoId = req.params.id;
      const { shares } = req.body;

      if (!shares || shares <= 0) {
        return res.status(400).json({ message: "Invalid number of shares" });
      }

      const user = await storage.getUser(userId);
      const ipo = await storage.getIpo(ipoId);

      if (!user || !ipo) {
        return res.status(404).json({ message: "User or IPO not found" });
      }

      if (ipo.status !== "active") {
        return res.status(400).json({ message: "IPO is not currently active" });
      }

      const availableShares = ipo.sharesOffered - ipo.sharesSold;
      if (shares > availableShares) {
        return res.status(400).json({ message: "Not enough shares available" });
      }

      // Round total cost to nearest integer to avoid decimal ubits
      const totalCost = Math.round(shares * ipo.initialPrice);
      if (user.ubits < totalCost) {
        return res.status(400).json({ message: "Insufficient Ubits" });
      }

      const bonusShares = Math.floor(shares * ipo.earlyInvestorBonus);
      const totalShares = shares + bonusShares;

      // Check if total shares (paid + bonus) would exceed available shares
      if (ipo.sharesSold + totalShares > ipo.sharesOffered) {
        return res.status(400).json({ message: "Not enough shares available (including bonus allocation)" });
      }

      await storage.updateUserUbits(userId, user.ubits - totalCost);

      await storage.participateInIpo({
        ipoId,
        userId,
        shares,
        amountPaid: totalCost,
        bonusShares,
      });

      // Add purchased shares to holdings with correct cost basis
      await storage.createOrUpdateHolding(userId, ipo.youtuberId, shares, ipo.initialPrice);
      
      // Add bonus shares without affecting cost basis
      if (bonusShares > 0) {
        await storage.addBonusShares(userId, ipo.youtuberId, bonusShares);
      }

      await storage.createTransaction({
        userId,
        youtuberId: ipo.youtuberId,
        type: "buy",
        shares: totalShares,
        pricePerShare: ipo.initialPrice,
        totalAmount: totalCost,
      });

      // Update shares sold - track total shares distributed (paid + bonus)
      const newSharesSold = ipo.sharesSold + totalShares;
      const isCompleted = newSharesSold >= ipo.sharesOffered;
      await storage.updateIpoStatus(ipoId, isCompleted ? "completed" : "active", newSharesSold);

      res.json({ 
        message: "IPO participation successful",
        shares,
        bonusShares,
        totalShares,
        amountPaid: totalCost,
      });
    } catch (error) {
      console.error("Error participating in IPO:", error);
      res.status(500).json({ message: "Failed to participate in IPO" });
    }
  });

  // Account reset route
  app.post("/api/user/reset", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      console.log(`Account reset requested by user: ${user.email}`);
      
      // Reset the user's account
      await storage.resetUserAccount(userId);
      
      // Trigger price recalculation to apply new algorithm
      console.log("Triggering price recalculation with updated algorithm...");
      await updateAllPrices();
      
      res.json({ message: "Account reset successful. All YouTuber prices have been recalculated with the updated algorithm." });
    } catch (error) {
      console.error("Error resetting account:", error);
      res.status(500).json({ message: "Failed to reset account" });
    }
  });

  // Admin route to get system stats (protected, admin-only)
  app.get("/api/admin/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user exists and is an admin
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      if (!user.isAdmin) {
        return res.status(403).json({ message: "Access denied: Admin privileges required" });
      }
      
      // Get system statistics
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch system stats" });
    }
  });

  // Admin route to trigger price updates manually (protected, admin-only)
  app.post("/api/admin/update-prices", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Check if user exists and is an admin
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      if (!user.isAdmin) {
        return res.status(403).json({ message: "Access denied: Admin privileges required" });
      }
      
      console.log(`Manual price update triggered by admin: ${user.email}`);
      
      // Run price update and wait for completion to provide feedback
      try {
        await updateAllPrices();
        res.json({ message: "Price update completed successfully" });
      } catch (updateError) {
        console.error("Price update failed:", updateError);
        res.status(500).json({ message: "Price update failed", error: String(updateError) });
      }
    } catch (error) {
      console.error("Error triggering price update:", error);
      res.status(500).json({ message: "Failed to trigger price update" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
