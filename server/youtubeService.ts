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

export function calculatePrice(metrics: PricingMetrics): number {
  const basePrice = (metrics.subscriberCount / 1000000) * 100;
  
  const engagementBonus = metrics.engagementRatio * 50;
  
  const viewsBonus = (metrics.avgViewsPerVideo / 1000000) * 10;
  
  const consistencyBonus = metrics.uploadConsistency * 20;
  
  const price = basePrice + engagementBonus + viewsBonus + consistencyBonus;
  
  return Math.max(Math.round(price * 100) / 100, 0.01);
}

export async function updateChannelPrice(channelId: string): Promise<number> {
  const metrics = await getChannelMetrics(channelId);
  return calculatePrice(metrics);
}
