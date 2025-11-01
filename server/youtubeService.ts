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
  const channelValueUSD = totalAnnualRevenue * subscriberMultiplier;
  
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
