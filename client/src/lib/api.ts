import { PostQueryForm, CollectionJobForm, QueryResponse, CollectionJob, SearchResponse } from "./types";

const API_BASE = "/api";

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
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

  async quickSearch(params: PostQueryForm): Promise<SearchResponse> {
    const searchParams = new URLSearchParams();
    searchParams.append("subreddits", params.subreddits);
    if (params.keywords) searchParams.append("keywords", params.keywords);
    if (params.min_score !== undefined) searchParams.append("min_score", params.min_score.toString());
    searchParams.append("limit", params.limit.toString());
    searchParams.append("sort_type", params.sort_type);
    searchParams.append("time_filter", params.time_filter);

    return this.request(`/query/posts/simple?${searchParams.toString()}`);
  }

  async createCollectionJob(job: CollectionJobForm): Promise<CollectionJob> {
    return this.request("/collect/jobs", {
      method: "POST",
      body: JSON.stringify(job),
    });
  }

  async getCollectionJobs(): Promise<CollectionJob[]> {
    return this.request("/collect/jobs");
  }

  async getCollectionJob(jobId: string): Promise<CollectionJob> {
    return this.request(`/collect/jobs/${jobId}`);
  }

  async cancelCollectionJob(jobId: string): Promise<void> {
    await this.request(`/collect/jobs/${jobId}/cancel`, {
      method: "POST",
    });
  }

  async getAnalytics(): Promise<any> {
    return this.request("/analytics");
  }

  async getDashboardStats(): Promise<any> {
    return this.request("/stats/dashboard");
  }

  async analyzeSentiment(text: string): Promise<any> {
    return this.request("/sentiment/analyze", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  }

  async exportData(params: any): Promise<any> {
    return this.request("/export", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }
}

export const api = new ApiClient();
