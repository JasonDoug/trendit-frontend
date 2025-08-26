import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useStoredPosts } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import { useLocation } from "wouter";
import type { RedditPost } from "@/types/api";

interface DataFilters {
  job_id?: string;
  subreddits?: string[];
  min_score?: number;
  date_from?: string;
  date_to?: string;
  content_types?: string[];
  page: number;
  limit: number;
  sort_by: string;
  sort_order: "asc" | "desc";
}

export default function DataExplorer() {
  const [, setLocation] = useLocation();
  const [filters, setFilters] = useState<DataFilters>({
    page: 1,
    limit: 50,
    sort_by: "created_utc",
    sort_order: "desc",
  });

  const [selectedSubreddits, setSelectedSubreddits] = useState<Record<string, boolean>>({
    python: true,
    MachineLearning: true,
    javascript: false,
    webdev: false,
  });

  const [contentTypes, setContentTypes] = useState<Record<string, boolean>>({
    text_posts: true,
    link_posts: true,
    video_posts: false,
  });

  const { data: postsData, isLoading, error } = useStoredPosts(filters);

  const handleApplyFilters = () => {
    const activeSubreddits = Object.entries(selectedSubreddits)
      .filter(([_, selected]) => selected)
      .map(([subreddit]) => subreddit);

    const activeContentTypes = Object.entries(contentTypes)
      .filter(([_, selected]) => selected)
      .map(([type]) => type);

    setFilters(prev => ({
      ...prev,
      subreddits: activeSubreddits.length > 0 ? activeSubreddits : undefined,
      content_types: activeContentTypes.length > 0 ? activeContentTypes : undefined,
      page: 1, // Reset to first page when applying new filters
    }));
  };

  const handleReset = () => {
    setSelectedSubreddits({
      python: false,
      MachineLearning: false,
      javascript: false,
      webdev: false,
    });
    setContentTypes({
      text_posts: false,
      link_posts: false,
      video_posts: false,
    });
    setFilters({
      page: 1,
      limit: 50,
      sort_by: "created_utc",
      sort_order: "desc",
    });
  };

  const getSentimentColor = (score?: number) => {
    if (score === undefined) return "bg-gray-100 text-gray-800";
    if (score > 0.1) return "bg-green-100 text-green-800";
    if (score < -0.1) return "bg-red-100 text-red-800";
    return "bg-yellow-100 text-yellow-800";
  };

  const getSentimentLabel = (score?: number, label?: string) => {
    if (label) return label;
    if (score === undefined) return "Unknown";
    if (score > 0.1) return "Positive";
    if (score < -0.1) return "Negative";
    return "Neutral";
  };

  if (error) {
    return (
      <div className="flex-1">
        <Header title="Data Explorer" subtitle="Browse and analyze your collected Reddit data" />
        <div className="p-6">
          <div className="text-center py-12">
            <i className="fas fa-exclamation-circle text-red-500 text-4xl mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load data</h3>
            <p className="text-gray-600">Please check your connection and try again</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <Header title="Data Explorer" subtitle="Browse and analyze your collected Reddit data" />
      
      <main className="p-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Filters Panel */}
          <div className="col-span-12 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Source</label>
                  <Select 
                    value={filters.job_id || ""}
                    onValueChange={(value) => setFilters(prev => ({ ...prev, job_id: value || undefined }))}
                  >
                    <SelectTrigger data-testid="select-job-source">
                      <SelectValue placeholder="All Jobs" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Jobs</SelectItem>
                      <SelectItem value="job_abc123">job_abc123 (Python, ML)</SelectItem>
                      <SelectItem value="job_def456">job_def456 (JS, WebDev)</SelectItem>
                      <SelectItem value="job_ghi789">job_ghi789 (r/all)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subreddits</label>
                  <div className="space-y-2">
                    {Object.entries(selectedSubreddits).map(([subreddit, selected]) => (
                      <div key={subreddit} className="flex items-center space-x-2">
                        <Checkbox
                          id={`subreddit-${subreddit}`}
                          checked={selected}
                          onCheckedChange={(checked) => 
                            setSelectedSubreddits(prev => ({ ...prev, [subreddit]: !!checked }))
                          }
                          data-testid={`checkbox-subreddit-${subreddit}`}
                        />
                        <label htmlFor={`subreddit-${subreddit}`} className="text-sm text-gray-700">
                          {subreddit} {subreddit === "python" && "(2,456)"}
                          {subreddit === "MachineLearning" && "(1,834)"}
                          {subreddit === "javascript" && "(3,210)"}
                          {subreddit === "webdev" && "(2,689)"}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Score Range</label>
                  <Input
                    type="number"
                    placeholder="Minimum score"
                    value={filters.min_score || ""}
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      min_score: e.target.value ? parseInt(e.target.value) : undefined 
                    }))}
                    data-testid="input-min-score"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
                  <div className="space-y-2">
                    <Input
                      type="date"
                      value={filters.date_from || ""}
                      onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value || undefined }))}
                      data-testid="input-date-from"
                    />
                    <Input
                      type="date"
                      value={filters.date_to || ""}
                      onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value || undefined }))}
                      data-testid="input-date-to"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
                  <div className="space-y-2">
                    {Object.entries(contentTypes).map(([type, selected]) => (
                      <div key={type} className="flex items-center space-x-2">
                        <Checkbox
                          id={`content-${type}`}
                          checked={selected}
                          onCheckedChange={(checked) => 
                            setContentTypes(prev => ({ ...prev, [type]: !!checked }))
                          }
                          data-testid={`checkbox-content-${type}`}
                        />
                        <label htmlFor={`content-${type}`} className="text-sm text-gray-700">
                          {type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Button 
                    onClick={handleApplyFilters}
                    className="w-full bg-reddit hover:bg-reddit-dark"
                    data-testid="button-apply-filters"
                  >
                    Apply Filters
                  </Button>
                  
                  <Button 
                    variant="outline"
                    onClick={handleReset}
                    className="w-full"
                    data-testid="button-reset-filters"
                  >
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Results Panel */}
          <div className="col-span-12 lg:col-span-9">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Collected Data</CardTitle>
                    <p className="text-gray-500 mt-1">
                      {isLoading 
                        ? "Loading..." 
                        : `Showing ${postsData?.posts?.length || 0} posts from ${filters.subreddits?.length || "all"} subreddits`
                      }
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Select 
                      value={filters.sort_by}
                      onValueChange={(value) => setFilters(prev => ({ ...prev, sort_by: value }))}
                    >
                      <SelectTrigger className="w-48" data-testid="select-sort-by">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="score">Sort by Score</SelectItem>
                        <SelectItem value="created_utc">Sort by Date</SelectItem>
                        <SelectItem value="num_comments">Sort by Comments</SelectItem>
                        <SelectItem value="upvote_ratio">Sort by Upvote Ratio</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={() => setLocation("/export")}
                      className="bg-reddit hover:bg-reddit-dark"
                      data-testid="button-export-data"
                    >
                      <i className="fas fa-download mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-20 bg-gray-200 rounded" />
                      </div>
                    ))}
                  </div>
                ) : !postsData?.posts || postsData.posts.length === 0 ? (
                  <div className="text-center py-12">
                    <i className="fas fa-search text-gray-400 text-4xl mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No data found</h3>
                    <p className="text-gray-600 mb-4">No posts match your current filter criteria.</p>
                    <Button 
                      variant="outline"
                      onClick={handleReset}
                    >
                      Clear Filters
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Post
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Subreddit
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Score
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Comments
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Sentiment
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {postsData.posts.map((post: RedditPost) => (
                          <tr key={post.reddit_id} className="hover:bg-gray-50" data-testid={`post-row-${post.reddit_id}`}>
                            <td className="px-6 py-4">
                              <div className="max-w-sm">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {post.title}
                                </p>
                                <p className="text-xs text-gray-500">by u/{post.author}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="secondary">
                                r/{post.subreddit}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              ↑ {post.score}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              💬 {post.num_comments}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(post.created_utc).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge className={getSentimentColor(post.sentiment_score)}>
                                {getSentimentLabel(post.sentiment_score, post.sentiment_label)}
                                {post.sentiment_score && ` (${post.sentiment_score.toFixed(2)})`}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                {postsData?.posts && postsData.posts.length > 0 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-700">
                      Showing {(filters.page - 1) * filters.limit + 1} to {Math.min(filters.page * filters.limit, postsData.total)} of {postsData.total} posts
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                        disabled={filters.page === 1}
                        data-testid="button-prev-page"
                      >
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="bg-reddit text-white"
                      >
                        {filters.page}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                        disabled={filters.page * filters.limit >= postsData.total}
                        data-testid="button-next-page"
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
