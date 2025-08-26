import { type User, type InsertUser, type CollectionJob, type InsertCollectionJob, type RedditPost } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Dashboard stats
  getDashboardStats(): Promise<any>;
  
  // Quick search
  quickSearch(params: any): Promise<any>;
  
  // Collection jobs
  createCollectionJob(job: InsertCollectionJob): Promise<CollectionJob>;
  getCollectionJobs(): Promise<CollectionJob[]>;
  getCollectionJob(jobId: string): Promise<CollectionJob | undefined>;
  cancelCollectionJob(jobId: string): Promise<void>;
  updateJobProgress(jobId: string, progress: number, collectedPosts: number, collectedComments: number): Promise<void>;
  
  // Analytics
  getAnalytics(): Promise<any>;
  
  // Sentiment analysis
  analyzeSentiment(text: string): Promise<any>;
  
  // Export
  exportData(params: any): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private collectionJobs: Map<string, CollectionJob> = new Map();
  private posts: RedditPost[] = [];

  constructor() {
    this.users = new Map();
    this.collectionJobs = new Map();
    this.posts = [];
    
    // Initialize with some sample jobs for demo
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleJobs: CollectionJob[] = [
      {
        id: 1,
        job_id: "job_abc123",
        status: "completed",
        progress: 100,
        total_expected: 2456,
        collected_posts: 2456,
        collected_comments: 8934,
        error_message: null,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
        started_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        completed_at: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
        subreddits: ["python", "MachineLearning"],
        keywords: ["AI", "neural networks"],
        post_limit: 2500,
        comment_limit: 50,
        max_comment_depth: 3,
        min_score: 5,
        min_upvote_ratio: 0.7,
        sort_types: ["hot"],
        time_filters: ["week"],
        date_from: null,
        date_to: null,
        exclude_nsfw: true,
        anonymize_users: true,
      },
      {
        id: 2,
        job_id: "job_def456",
        status: "running",
        progress: 65,
        total_expected: 3210,
        collected_posts: 2087,
        collected_comments: 5123,
        error_message: null,
        created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
        started_at: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
        completed_at: null,
        subreddits: ["javascript", "webdev", "reactjs"],
        keywords: ["performance", "async"],
        post_limit: 3500,
        comment_limit: 100,
        max_comment_depth: 3,
        min_score: 0,
        min_upvote_ratio: 0.5,
        sort_types: ["hot", "top"],
        time_filters: ["week"],
        date_from: null,
        date_to: null,
        exclude_nsfw: true,
        anonymize_users: true,
      },
      {
        id: 3,
        job_id: "job_ghi789",
        status: "pending",
        progress: 0,
        total_expected: 5000,
        collected_posts: 0,
        collected_comments: 0,
        error_message: null,
        created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
        started_at: null,
        completed_at: null,
        subreddits: ["all"],
        keywords: ["trending"],
        post_limit: 5000,
        comment_limit: 25,
        max_comment_depth: 2,
        min_score: 50,
        min_upvote_ratio: 0.8,
        sort_types: ["hot"],
        time_filters: ["day"],
        date_from: null,
        date_to: null,
        exclude_nsfw: true,
        anonymize_users: true,
      }
    ];

    sampleJobs.forEach(job => {
      this.collectionJobs.set(job.job_id, job);
    });

    // Simulate job progress updates
    this.simulateJobProgress();
  }

  private simulateJobProgress() {
    setInterval(() => {
      const runningJobs = Array.from(this.collectionJobs.values()).filter(job => job.status === "running");
      
      runningJobs.forEach(job => {
        if (job.progress < 100) {
          const increment = Math.floor(Math.random() * 5) + 1;
          const newProgress = Math.min(job.progress + increment, 100);
          const newPosts = Math.floor((newProgress / 100) * job.total_expected);
          const newComments = Math.floor(newPosts * 2.5); // Simulate comment collection
          
          this.updateJobProgress(job.job_id, newProgress, newPosts, newComments);
          
          // Complete job if progress reaches 100%
          if (newProgress >= 100) {
            const updatedJob = this.collectionJobs.get(job.job_id);
            if (updatedJob) {
              updatedJob.status = "completed";
              updatedJob.completed_at = new Date().toISOString();
            }
          }
        }
      });
    }, 10000); // Update every 10 seconds
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getDashboardStats(): Promise<any> {
    const totalJobs = this.collectionJobs.size;
    const runningJobs = Array.from(this.collectionJobs.values()).filter(job => job.status === "running").length;
    const completedJobs = Array.from(this.collectionJobs.values()).filter(job => job.status === "completed");
    const totalPosts = completedJobs.reduce((sum, job) => sum + job.collected_posts, 0);
    
    return {
      api_calls_today: Math.floor(Math.random() * 2000) + 1000,
      active_jobs: runningJobs,
      total_posts: totalPosts,
      storage_used: Math.floor(totalPosts / 1000 * 2.4), // Simulate GB usage
    };
  }

  async quickSearch(params: any): Promise<any> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    
    // Simulate search results
    const mockResults = [
      {
        id: 1,
        reddit_id: "abc123",
        title: "Best practices for async/await in Python 3.11",
        selftext: "Looking for comprehensive guide on implementing async/await patterns...",
        url: null,
        permalink: "/r/python/comments/abc123/best_practices_for_asyncawait/",
        subreddit: "python",
        author: "pythondev2023",
        created_utc: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        score: 247,
        upvote_ratio: 0.92,
        num_comments: 34,
        is_self: true,
        is_video: false,
        over_18: false,
        spoiler: false,
        locked: false,
        stickied: false,
        sentiment_score: 0.72,
        sentiment_label: "Positive",
      },
      {
        id: 2,
        reddit_id: "def456",
        title: "Machine Learning model deployment strategies",
        selftext: "Sharing my experience deploying ML models in production...",
        url: null,
        permalink: "/r/MachineLearning/comments/def456/ml_deployment/",
        subreddit: "MachineLearning",
        author: "mlexpert",
        created_utc: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        score: 412,
        upvote_ratio: 0.89,
        num_comments: 67,
        is_self: true,
        is_video: false,
        over_18: false,
        spoiler: false,
        locked: false,
        stickied: false,
        sentiment_score: 0.68,
        sentiment_label: "Positive",
      }
    ];

    const filteredResults = mockResults.filter(post => {
      const subreddits = params.subreddits.split(',').map((s: string) => s.trim().toLowerCase());
      return subreddits.includes(post.subreddit.toLowerCase());
    });

    return {
      query_type: "simple_search",
      parameters: params,
      results: filteredResults,
      count: filteredResults.length,
      execution_time_ms: Math.floor(Math.random() * 500) + 100,
      reddit_api_calls: Math.floor(Math.random() * 10) + 1,
      filters_applied: ["subreddit_filter", "score_filter"],
    };
  }

  async createCollectionJob(job: InsertCollectionJob): Promise<CollectionJob> {
    const jobId = `job_${randomUUID().substring(0, 8)}`;
    const newJob: CollectionJob = {
      id: this.collectionJobs.size + 1,
      job_id: jobId,
      status: "pending",
      progress: 0,
      total_expected: job.post_limit,
      collected_posts: 0,
      collected_comments: 0,
      error_message: null,
      created_at: new Date().toISOString(),
      started_at: null,
      completed_at: null,
      subreddits: job.subreddits,
      keywords: job.keywords || [],
      post_limit: job.post_limit,
      comment_limit: job.comment_limit,
      max_comment_depth: job.max_comment_depth,
      min_score: job.min_score,
      min_upvote_ratio: job.min_upvote_ratio,
      sort_types: job.sort_types,
      time_filters: job.time_filters,
      date_from: job.date_from,
      date_to: job.date_to,
      exclude_nsfw: job.exclude_nsfw,
      anonymize_users: job.anonymize_users,
    };
    
    this.collectionJobs.set(jobId, newJob);
    
    // Start job processing after a delay
    setTimeout(() => {
      const job = this.collectionJobs.get(jobId);
      if (job && job.status === "pending") {
        job.status = "running";
        job.started_at = new Date().toISOString();
      }
    }, 5000);
    
    return newJob;
  }

  async getCollectionJobs(): Promise<CollectionJob[]> {
    return Array.from(this.collectionJobs.values()).sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getCollectionJob(jobId: string): Promise<CollectionJob | undefined> {
    return this.collectionJobs.get(jobId);
  }

  async cancelCollectionJob(jobId: string): Promise<void> {
    const job = this.collectionJobs.get(jobId);
    if (job && (job.status === "pending" || job.status === "running")) {
      job.status = "cancelled";
      job.completed_at = new Date().toISOString();
    }
  }

  async updateJobProgress(jobId: string, progress: number, collectedPosts: number, collectedComments: number): Promise<void> {
    const job = this.collectionJobs.get(jobId);
    if (job) {
      job.progress = progress;
      job.collected_posts = collectedPosts;
      job.collected_comments = collectedComments;
    }
  }

  async getAnalytics(): Promise<any> {
    const jobs = Array.from(this.collectionJobs.values());
    const completedJobs = jobs.filter(job => job.status === "completed");
    
    return {
      total_posts: completedJobs.reduce((sum, job) => sum + job.collected_posts, 0),
      total_comments: completedJobs.reduce((sum, job) => sum + job.collected_comments, 0),
      avg_score: 127.3,
      avg_sentiment: 0.34,
      top_subreddits: [
        { name: "python", posts: 3247, percentage: 85 },
        { name: "javascript", posts: 2891, percentage: 76 },
        { name: "MachineLearning", posts: 2156, percentage: 56 },
        { name: "webdev", posts: 1823, percentage: 48 },
      ],
      sentiment_distribution: [
        { label: "Positive", percentage: 42, color: "green" },
        { label: "Neutral", percentage: 35, color: "blue" },
        { label: "Negative", percentage: 18, color: "red" },
        { label: "Unknown", percentage: 5, color: "gray" },
      ],
      trending_keywords: [
        { keyword: "machine learning", count: 847 },
        { keyword: "async/await", count: 623 },
        { keyword: "neural networks", count: 456 },
        { keyword: "react hooks", count: 389 },
        { keyword: "api design", count: 234 },
        { keyword: "deployment", count: 187 },
      ],
    };
  }

  async analyzeSentiment(text: string): Promise<any> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, Math.random() * 2000 + 500));
    
    // Simple sentiment analysis simulation
    const positiveWords = ["good", "great", "excellent", "amazing", "love", "fantastic", "awesome", "best"];
    const negativeWords = ["bad", "terrible", "awful", "hate", "worst", "horrible", "disappointing"];
    
    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    
    words.forEach(word => {
      if (positiveWords.some(pw => word.includes(pw))) positiveCount++;
      if (negativeWords.some(nw => word.includes(nw))) negativeCount++;
    });
    
    let score = 0;
    let label = "Neutral";
    
    if (positiveCount > negativeCount) {
      score = Math.min(0.9, 0.3 + (positiveCount - negativeCount) * 0.2);
      label = score > 0.6 ? "Very Positive" : "Positive";
    } else if (negativeCount > positiveCount) {
      score = Math.max(-0.9, -0.3 - (negativeCount - positiveCount) * 0.2);
      label = score < -0.6 ? "Very Negative" : "Negative";
    } else {
      score = (Math.random() - 0.5) * 0.4; // Small random variation around neutral
    }
    
    return {
      score: parseFloat(score.toFixed(2)),
      label,
      confidence: Math.min(0.95, 0.7 + Math.abs(score) * 0.3),
    };
  }

  async exportData(params: any): Promise<any> {
    // Simulate export processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const exportId = randomUUID();
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `reddit_export_${timestamp}_${exportId.substring(0, 8)}.${params.format}`;
    
    return {
      export_id: exportId,
      filename,
      status: "processing",
      estimated_size: "2.4 MB",
      records: 2456,
      columns: 18,
      estimated_time: "< 1 minute",
      download_url: `/api/download/${exportId}`,
    };
  }
}

export const storage = new MemStorage();
