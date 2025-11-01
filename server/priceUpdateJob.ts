import { db } from "./db";
import { youtubers } from "@shared/schema";
import { getChannelMetrics, calculatePrice } from "./youtubeService";
import { sql } from "drizzle-orm";

export async function updateAllPrices() {
  console.log("Starting price update job...");
  
  try {
    const allYoutubers = await db.select().from(youtubers);
    
    for (const youtuber of allYoutubers) {
      try {
        const metrics = await getChannelMetrics(youtuber.channelId);
        
        // Calculate new base price from YouTube metrics (fair value)
        const newBasePrice = calculatePrice(metrics, youtuber.totalShares);
        
        // Apply mean reversion: pull demandMultiplier toward 1.0 by 10% per day
        const currentMultiplier = youtuber.demandMultiplier;
        const reversionRate = 0.1;
        const newMultiplier = currentMultiplier + (1.0 - currentMultiplier) * reversionRate;
        
        // Calculate actual market price = base price × demand multiplier
        const newCurrentPrice = newBasePrice * newMultiplier;
        const priceChange = ((newCurrentPrice - youtuber.currentPrice) / youtuber.currentPrice) * 100;
        
        const updatedPriceHistory = [
          ...youtuber.priceHistory,
          {
            timestamp: Date.now(),
            price: newCurrentPrice,
          },
        ].slice(-180); // Keep 180 days (6 months) of historical data
        
        await db
          .update(youtubers)
          .set({
            basePrice: newBasePrice,
            demandMultiplier: newMultiplier,
            currentPrice: newCurrentPrice,
            priceChange24h: priceChange,
            subscriberCount: metrics.subscriberCount,
            averageViews: Math.round(metrics.avgViewsPerVideo),
            engagementRatio: metrics.engagementRatio,
            uploadConsistency: metrics.uploadConsistency,
            priceHistory: updatedPriceHistory,
            updatedAt: new Date(),
          })
          .where(sql`${youtubers.channelId} = ${youtuber.channelId}`);
        
        console.log(`✓ Updated ${youtuber.name}: $${youtuber.currentPrice.toFixed(2)} → $${newCurrentPrice.toFixed(2)} (${priceChange > 0 ? '+' : ''}${priceChange.toFixed(2)}%) [Base: $${newBasePrice.toFixed(2)}, Multiplier: ${newMultiplier.toFixed(3)}x]`);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Failed to update ${youtuber.name}:`, error);
      }
    }
    
    console.log("Price update job completed!");
  } catch (error) {
    console.error("Error in price update job:", error);
  }
}

export function startPriceUpdateScheduler() {
  const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
  
  console.log("Price update scheduler started (runs every 24 hours)");
  
  setInterval(async () => {
    await updateAllPrices();
  }, TWENTY_FOUR_HOURS);
}
