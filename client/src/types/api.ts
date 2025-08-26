export type JobStatus = "pending" | "running" | "completed" | "failed" | "cancelled";

export type SortType = "hot" | "new" | "top" | "rising" | "controversial";
export type TimeFilter = "hour" | "day" | "week" | "month" | "year" | "all";

export interface PostQueryForm {
  subreddits: string;
  keywords?: string;
  min_score?: number;
  limit: number;
  sort_type: SortType;
  time_filter: TimeFilter;
}

export interface CollectionJobForm {
  subreddits: string[];
  sort_types: SortType[];
  time_filters: TimeFilter[];
  post_limit: number;
  comment_limit: number;
  max_comment_depth: number;
  keywords?: string[];
  min_score: number;
  min_upvote_ratio: number;
  date_from?: string;
  date_to?: string;
  exclude_nsfw: boolean;
  anonymize_users: boolean;
}

export interface CollectionJob {
  id: number;
  job_id: string;
  status: JobStatus;
  progress: number;
  total_expected: number;
  collected_posts: number;
  collected_comments: number;
  error_message?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  subreddits: string[];
  post_limit: number;
}

export interface RedditPost {
  id: number;
  reddit_id: string;
  title: string;
  selftext?: string;
  url?: string;
  permalink: string;
  subreddit: string;
  author: string;
  created_utc: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  is_self: boolean;
  is_video: boolean;
  over_18: boolean;
  spoiler: boolean;
  locked: boolean;
  stickied: boolean;
  sentiment_score?: number;
  sentiment_label?: string;
}

export interface QueryResponse {
  query_type: string;
  parameters: Record<string, any>;
  results: RedditPost[];
  count: number;
  execution_time_ms: number;
  reddit_api_calls: number;
  filters_applied: string[];
}

export interface SentimentResult {
  score: number;
  label: string;
  confidence: number;
}

export interface ApiError {
  detail: string | ValidationError[];
}

export interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface DashboardStats {
  totalPosts: number;
  activeCollections: number;
  apiCalls: number;
  avgResponseTime: string;
}
