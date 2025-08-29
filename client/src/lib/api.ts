import { PostQueryForm, CollectionJobForm, QueryResponse, CollectionJob, SearchResponse } from "./types";

const API_BASE = "https://trendit-supabase.onrender.com/api";

class ApiClient {
  private request = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const url = `${API_BASE}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Network error" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  quickSearch = async (params: PostQueryForm): Promise<SearchResponse> => {
    const searchParams = new URLSearchParams();
    searchParams.append("subreddits", params.subreddits);
    if (params.keywords) searchParams.append("keywords", params.keywords);
    if (params.min_score !== undefined) searchParams.append("min_score", params.min_score.toString());
    searchParams.append("limit", params.limit.toString());
    searchParams.append("sort_type", params.sort_type);
    searchParams.append("time_filter", params.time_filter);

    return this.request(`/query/posts/simple?${searchParams.toString()}`);
  }

  createCollectionJob = async (job: CollectionJobForm): Promise<CollectionJob> => {
    return this.request("/collect/jobs", {
      method: "POST",
      body: JSON.stringify(job),
    });
  }

  getCollectionJobs = async (): Promise<CollectionJob[]> => {
    const response = await this.request<{jobs: CollectionJob[]}>("/collect/jobs");
    return response.jobs || [];
  }

  getCollectionJob = async (jobId: string): Promise<CollectionJob> => {
    return this.request(`/collect/jobs/${jobId}`);
  }

  cancelCollectionJob = async (jobId: string): Promise<void> => {
    await this.request(`/collect/jobs/${jobId}/cancel`, {
      method: "POST",
    });
  }

  getAnalytics = async (jobId?: string): Promise<any> => {
    return jobId 
      ? this.request(`/data/analytics/${jobId}`)
      : this.request("/data/summary");
  }

  getDashboardStats = async (): Promise<any> => {
    return this.request("/data/summary");
  }

  analyzeSentiment = async (text: string): Promise<any> => {
    return this.request("/sentiment/analyze", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  }

  exportData = async (format: string, params: any): Promise<any> => {
    return this.request(`/export/posts/${format}`, {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // Additional API methods to match backend
  getScenarioData = async (scenarioId: number, params: any): Promise<any> => {
    const searchParams = new URLSearchParams(params);
    return this.request(`/scenarios/${scenarioId}?${searchParams.toString()}`);
  }

  getDataPosts = async (params: any): Promise<any> => {
    return this.request("/data/posts", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  getDataComments = async (params: any): Promise<any> => {
    return this.request("/data/comments", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  getSentimentStatus = async (): Promise<any> => {
    return this.request("/sentiment/status");
  }

  analyzeSentimentBatch = async (texts: string[]): Promise<any> => {
    return this.request("/sentiment/analyze-batch", {
      method: "POST",
      body: JSON.stringify({ texts }),
    });
  }
}

export const api = new ApiClient();
