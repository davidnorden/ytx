import { sql, relations } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Required for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  ubits: integer("ubits").notNull().default(1000000),
  lastDailyBonus: timestamp("last_daily_bonus"),
  dailyBonusStreak: integer("daily_bonus_streak").notNull().default(0),
  totalTradesCount: integer("total_trades_count").notNull().default(0),
  isAdmin: boolean("is_admin").notNull().default(false),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  subscriptionStatus: varchar("subscription_status"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// YouTubers (tradeable assets)
export const youtubers = pgTable("youtubers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  channelId: varchar("channel_id").notNull().unique(),
  name: varchar("name").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  category: varchar("category").notNull(), // Gaming, Beauty, Tech, etc.
  subscriberCount: integer("subscriber_count").notNull(),
  totalShares: integer("total_shares").notNull().default(10000000), // Each YouTuber divided into 10M shares
  basePrice: real("base_price").notNull().default(100), // Fair value from YouTube metrics
  demandMultiplier: real("demand_multiplier").notNull().default(1.0), // Market sentiment (0.5-2.0)
  currentPrice: real("current_price").notNull(), // basePrice * demandMultiplier
  priceChange24h: real("price_change_24h").notNull().default(0),
  averageViews: integer("average_views").notNull(),
  engagementRatio: real("engagement_ratio").notNull(),
  uploadConsistency: real("upload_consistency").notNull(),
  priceHistory: jsonb("price_history").$type<{ timestamp: number; price: number }[]>().notNull().default([]),
  verified: boolean("verified").notNull().default(false),
  latestVideoId: varchar("latest_video_id"),
  latestVideoTitle: varchar("latest_video_title"),
  latestVideoThumbnail: varchar("latest_video_thumbnail"),
  latestVideoPublishedAt: varchar("latest_video_published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertYoutuberSchema = createInsertSchema(youtubers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  priceHistory: true,
});

export type InsertYoutuber = z.infer<typeof insertYoutuberSchema>;
export type Youtuber = typeof youtubers.$inferSelect;

// IPOs (Initial Public Offerings)
export const ipos = pgTable("ipos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  youtuberId: varchar("youtuber_id").notNull().references(() => youtubers.id),
  status: varchar("status").notNull().default("upcoming"), // upcoming, active, completed
  launchDate: timestamp("launch_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  initialPrice: real("initial_price").notNull(),
  sharesOffered: integer("shares_offered").notNull(),
  sharesSold: integer("shares_sold").notNull().default(0),
  earlyInvestorBonus: real("early_investor_bonus").notNull().default(0.1), // 10% extra shares
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIpoSchema = createInsertSchema(ipos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  sharesSold: true,
});

export type InsertIpo = z.infer<typeof insertIpoSchema>;
export type Ipo = typeof ipos.$inferSelect;

// IPO Participations
export const ipoParticipations = pgTable("ipo_participations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ipoId: varchar("ipo_id").notNull().references(() => ipos.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  shares: integer("shares").notNull(),
  amountPaid: real("amount_paid").notNull(),
  bonusShares: integer("bonus_shares").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export type InsertIpoParticipation = typeof ipoParticipations.$inferInsert;
export type IpoParticipation = typeof ipoParticipations.$inferSelect;

// Portfolio Holdings
export const portfolioHoldings = pgTable("portfolio_holdings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  youtuberId: varchar("youtuber_id").notNull().references(() => youtubers.id, { onDelete: 'cascade' }),
  shares: integer("shares").notNull(),
  averagePurchasePrice: real("average_purchase_price").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPortfolioHoldingSchema = createInsertSchema(portfolioHoldings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPortfolioHolding = z.infer<typeof insertPortfolioHoldingSchema>;
export type PortfolioHolding = typeof portfolioHoldings.$inferSelect;

// Transactions
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  youtuberId: varchar("youtuber_id").notNull().references(() => youtubers.id),
  type: varchar("type").notNull(), // "buy" or "sell"
  shares: integer("shares").notNull(),
  pricePerShare: real("price_per_share").notNull(),
  totalAmount: real("total_amount").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

// Achievements
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey(),
  name: varchar("name").notNull(),
  description: text("description").notNull(),
  icon: varchar("icon").notNull(), // lucide icon name
  category: varchar("category").notNull(), // "trading", "portfolio", "social", "streak", "special"
  requirement: integer("requirement").notNull(),
  rarity: varchar("rarity").notNull(), // "common", "rare", "epic", "legendary"
  ubitReward: integer("ubit_reward").notNull().default(0), // Ubit bonus for unlocking
  visualStrategy: varchar("visual_strategy"), // "category", "specific", "dynamic", "hero"
  youtuberIds: text("youtuber_ids").array(), // For specific strategy
  categoryFilter: varchar("category_filter"), // For category strategy (Gaming, Tech, etc.)
});

export type Achievement = typeof achievements.$inferSelect;

// User Achievements
export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  achievementId: varchar("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  unlockedAt: true,
});

export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  holdings: many(portfolioHoldings),
  transactions: many(transactions),
  achievements: many(userAchievements),
}));

export const youtubersRelations = relations(youtubers, ({ many }) => ({
  holdings: many(portfolioHoldings),
  transactions: many(transactions),
}));

export const portfolioHoldingsRelations = relations(portfolioHoldings, ({ one }) => ({
  user: one(users, {
    fields: [portfolioHoldings.userId],
    references: [users.id],
  }),
  youtuber: one(youtubers, {
    fields: [portfolioHoldings.youtuberId],
    references: [youtubers.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
  youtuber: one(youtubers, {
    fields: [transactions.youtuberId],
    references: [youtubers.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, {
    fields: [userAchievements.userId],
    references: [users.id],
  }),
  achievement: one(achievements, {
    fields: [userAchievements.achievementId],
    references: [achievements.id],
  }),
}));
