import memoizee from "memoizee";

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

interface YouTubeChannelStats {
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  channelThumbnail: string;
  latestVideo?: {
    videoId: string;
    title: string;
    thumbnail: string;
    publishedAt: string;
  };
  recentVideos: {
    viewCount: number;
    likeCount: number;
    commentCount: number;
  }[];
}

interface ChannelResponse {
  items: {
    id: string;
    snippet: {
      title: string;
      description: string;
      customUrl?: string;
      thumbnails: {
        high: {
          url: string;
        };
      };
    };
    statistics: {
      subscriberCount: string;
      viewCount: string;
      videoCount: string;
    };
  }[];
}

interface VideosResponse {
  items: {
    id: string;
    snippet: {
      title: string;
      publishedAt: string;
      thumbnails: {
        high: {
          url: string;
        };
      };
    };
    statistics: {
      viewCount: string;
      likeCount: string;
      commentCount: string;
    };
  }[];
}

async function fetchChannelStats(channelId: string): Promise<YouTubeChannelStats> {
  if (!YOUTUBE_API_KEY) {
    throw new Error("YOUTUBE_API_KEY is not configured");
  }

  const channelUrl = `${YOUTUBE_API_BASE}/channels?part=snippet,statistics&id=${channelId}&key=${YOUTUBE_API_KEY}`;
  const channelRes = await fetch(channelUrl);
  
  if (!channelRes.ok) {
    throw new Error(`YouTube API error: ${channelRes.status} ${channelRes.statusText}`);
  }

  const channelData: ChannelResponse = await channelRes.json();
  
  if (!channelData.items || channelData.items.length === 0) {
    throw new Error(`Channel not found: ${channelId}`);
  }

  const channel = channelData.items[0];
  const stats = channel.statistics;
  const channelThumbnail = channel.snippet.thumbnails.high.url;

  const uploadsPlaylistId = `UU${channelId.slice(2)}`;
  const playlistUrl = `${YOUTUBE_API_BASE}/playlistItems?part=contentDetails&playlistId=${uploadsPlaylistId}&maxResults=10&key=${YOUTUBE_API_KEY}`;
  const playlistRes = await fetch(playlistUrl);
  
  let recentVideos: YouTubeChannelStats["recentVideos"] = [];
  let latestVideo: YouTubeChannelStats["latestVideo"] = undefined;
  
  if (playlistRes.ok) {
    const playlistData = await playlistRes.json();
    const videoIds = playlistData.items?.map((item: any) => item.contentDetails.videoId) || [];
    
    if (videoIds.length > 0) {
      const videosUrl = `${YOUTUBE_API_BASE}/videos?part=snippet,statistics&id=${videoIds.join(",")}&key=${YOUTUBE_API_KEY}`;
      const videosRes = await fetch(videosUrl);
      
      if (videosRes.ok) {
        const videosData: VideosResponse = await videosRes.json();
        recentVideos = videosData.items.map(video => ({
          viewCount: parseInt(video.statistics.viewCount || "0"),
          likeCount: parseInt(video.statistics.likeCount || "0"),
          commentCount: parseInt(video.statistics.commentCount || "0"),
        }));
        
        // Get latest video details
        if (videosData.items.length > 0) {
          const latest = videosData.items[0];
          latestVideo = {
            videoId: latest.id,
            title: latest.snippet.title,
            thumbnail: latest.snippet.thumbnails.high.url,
            publishedAt: latest.snippet.publishedAt,
          };
        }
      }
    }
  }

  return {
    subscriberCount: parseInt(stats.subscriberCount),
    viewCount: parseInt(stats.viewCount),
    videoCount: parseInt(stats.videoCount),
    channelThumbnail,
    latestVideo,
    recentVideos,
  };
}

const memoizedFetchChannelStats = memoizee(fetchChannelStats, {
  maxAge: 1000 * 60 * 60,
  promise: true,
});

export interface PricingMetrics {
  subscriberCount: number;
  avgViewsPerVideo: number;
  engagementRatio: number;
  uploadConsistency: number;
}

export async function getChannelMetrics(channelId: string): Promise<PricingMetrics> {
  const stats = await memoizedFetchChannelStats(channelId);
  
  let avgViewsPerVideo = 0;
  let engagementRatio = 0;
  
  if (stats.recentVideos.length > 0) {
    const totalViews = stats.recentVideos.reduce((sum, v) => sum + v.viewCount, 0);
    avgViewsPerVideo = totalViews / stats.recentVideos.length;
    
    const totalEngagement = stats.recentVideos.reduce(
      (sum, v) => sum + v.likeCount + v.commentCount,
      0
    );
    const totalVideoViews = stats.recentVideos.reduce((sum, v) => sum + v.viewCount, 0);
    engagementRatio = totalVideoViews > 0 ? totalEngagement / totalVideoViews : 0;
  }
  
  const uploadConsistency = Math.min(stats.videoCount / 100, 1);

  return {
    subscriberCount: stats.subscriberCount,
    avgViewsPerVideo,
    engagementRatio,
    uploadConsistency,
  };
}

export function calculatePrice(metrics: PricingMetrics, totalShares: number = 10000000): number {
  // New Economic Model based on real-world channel valuation
  // 1 ubit = $0.01 USD
  // price_per_share = (Channel Value USD / Total Shares) / 0.01
  
  // Detect abnormally low engagement (likely inactive/dead channels or bad data)
  // Expected minimum: ~1% of subscribers should watch each video
  const expectedMinViews = metrics.subscriberCount * 0.01;
  const actualAvgViews = metrics.avgViewsPerVideo;
  
  // If views are abnormally low (<1% of subs), use subscriber-based fallback
  let channelValueUSD: number;
  
  if (actualAvgViews < expectedMinViews && metrics.subscriberCount > 1000000) {
    // FALLBACK: Subscriber-based valuation for inactive/low-engagement channels
    // Use a conservative $0.50-$2.00 per subscriber based on channel size
    const valuePerSubscriber = Math.max(0.50, Math.min(2.00, 0.50 + (metrics.subscriberCount / 100000000)));
    channelValueUSD = metrics.subscriberCount * valuePerSubscriber;
  } else {
    // STANDARD: Performance-based valuation for active channels
    
    // Step 1: Estimate annual revenue based on views and engagement
    // Average CPM (Cost Per Mille) for YouTube: $2-$5, we'll use $3
    const CPM = 3;
    
    // Estimate monthly videos (based on upload consistency, max 30 per month)
    const estimatedMonthlyVideos = Math.max(Math.min(metrics.uploadConsistency * 30, 30), 1);
    
    // Estimate monthly views
    const monthlyViews = metrics.avgViewsPerVideo * estimatedMonthlyVideos;
    
    // Estimate ad revenue per year
    const annualAdRevenue = (monthlyViews * 12 * CPM) / 1000;
    
    // Step 2: Estimate sponsorship/brand deal revenue
    // Typically 1-3x the ad revenue for successful channels
    // Factor in engagement ratio - higher engagement = more sponsor value
    // Engagement ratio is typically 0.01-0.05 (1-5%), multiply by 50 to get 0.5-2.5 bonus
    const sponsorshipMultiplier = 1 + Math.min(metrics.engagementRatio * 50, 2);
    const annualSponsorshipRevenue = annualAdRevenue * sponsorshipMultiplier;
    
    // Step 3: Total annual revenue
    const totalAnnualRevenue = annualAdRevenue + annualSponsorshipRevenue;
    
    // Step 4: Apply business valuation multiple (2-5x annual revenue)
    // Larger channels (more subscribers) get higher multiples
    // Caps at 5x for mega-channels
    const subscriberMultiplier = Math.min(2 + (metrics.subscriberCount / 50000000), 5);
    
    // Step 5: Calculate total channel valuation in USD
    channelValueUSD = totalAnnualRevenue * subscriberMultiplier;
  }
  
  // Add subscriber count floor: Even "dead" channels with large audiences have some value
  // Minimum $100k for channels with 1M+ subs, scaling up
  if (metrics.subscriberCount > 1000000) {
    const subscriberFloor = (metrics.subscriberCount / 1000000) * 100000; // $100k per million subs
    channelValueUSD = Math.max(channelValueUSD, subscriberFloor);
  }
  
  // Step 6: Calculate price per share
  // Divide total value by number of shares, then convert to ubits
  const pricePerShareUSD = channelValueUSD / totalShares;
  const pricePerShareUbits = pricePerShareUSD / 0.01;
  
  // Ensure minimum price of 1 ubit ($0.01 USD per share)
  return Math.max(Math.round(pricePerShareUbits * 100) / 100, 1);
}

export async function updateChannelPrice(channelId: string): Promise<number> {
  const metrics = await getChannelMetrics(channelId);
  return calculatePrice(metrics);
}

/**
 * Calculate trading impact on demand multiplier
 * Larger trades relative to total shares have more price impact
 * 
 * @param sharesTrade - Number of shares traded (positive for buy, negative for sell)
 * @param totalShares - Total shares available for this YouTuber
 * @param currentMultiplier - Current demand multiplier
 * @returns New demand multiplier (clamped between 0.5 and 2.0)
 */
export function calculateTradingImpact(
  sharesTraded: number,
  totalShares: number,
  currentMultiplier: number
): number {
  // Calculate what percentage of total shares are being traded
  const tradePercentage = Math.abs(sharesTraded) / totalShares;
  
  // Impact factor: each 1% of shares traded moves multiplier by 0.5%
  // This means trading 10% of shares moves price by 5%
  const impactFactor = 0.5;
  const priceImpact = tradePercentage * impactFactor;
  
  // Positive for buys (increases multiplier), negative for sells (decreases it)
  const direction = sharesTraded > 0 ? 1 : -1;
  const newMultiplier = currentMultiplier + (priceImpact * direction);
  
  // Clamp multiplier between 0.5x and 2.0x
  // This prevents extreme price manipulation
  return Math.max(0.5, Math.min(2.0, newMultiplier));
}
