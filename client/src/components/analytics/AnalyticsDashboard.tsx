import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAnalytics } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import { useState } from "react";

interface AnalyticsData {
  total_posts: number;
  avg_score: number;
  engagement_rate: number;
  sentiment_score: number;
  subreddit_distribution: Array<{ subreddit: string; count: number; percentage: number }>;
  sentiment_distribution: {
    positive: number;
    neutral: number;
    negative: number;
    unknown: number;
  };
  trending_keywords: Array<{ keyword: string; count: number }>;
  top_posts: Array<{ title: string; score: number; subreddit: string }>;
}

export default function AnalyticsDashboard() {
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [timeRange, setTimeRange] = useState("week");
  
  const { data: analyticsData, isLoading, error } = useAnalytics(selectedJob || undefined);

  const mockData: AnalyticsData = {
    total_posts: 25647,
    avg_score: 127,
    engagement_rate: 3.4,
    sentiment_score: 0.24,
    subreddit_distribution: [
      { subreddit: "python", count: 3247, percentage: 85 },
      { subreddit: "javascript", count: 2891, percentage: 76 },
      { subreddit: "MachineLearning", count: 2156, percentage: 56 },
      { subreddit: "webdev", count: 1823, percentage: 48 },
    ],
    sentiment_distribution: {
      positive: 42,
      neutral: 35,
      negative: 18,
      unknown: 5,
    },
    trending_keywords: [
      { keyword: "machine learning", count: 847 },
      { keyword: "async/await", count: 623 },
      { keyword: "neural networks", count: 456 },
      { keyword: "react hooks", count: 389 },
      { keyword: "api design", count: 234 },
      { keyword: "deployment", count: 187 },
    ],
    top_posts: [
      { title: "Best practices for async/await in Python", score: 1247, subreddit: "python" },
      { title: "Machine Learning Model Deployment Guide", score: 892, subreddit: "MachineLearning" },
      { title: "React 18 Performance Tips", score: 756, subreddit: "javascript" },
    ],
  };

  // Use mock data if API data is not available
  const data = analyticsData || mockData;

  if (error) {
    return (
      <div className="flex-1">
        <Header title="Analytics Dashboard" subtitle="Insights and trends from your Reddit data" />
        <div className="p-6">
          <div className="text-center py-12">
            <i className="fas fa-exclamation-circle text-red-500 text-4xl mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load analytics</h3>
            <p className="text-gray-600">Please check your connection and try again</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <Header title="Analytics Dashboard" subtitle="Insights and trends from your Reddit data" />
      
      <main className="p-6" data-testid="analytics-main">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Controls */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Select value={selectedJob} onValueChange={setSelectedJob}>
                    <SelectTrigger className="w-64" data-testid="select-job">
                      <SelectValue placeholder="All Jobs" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Jobs</SelectItem>
                      <SelectItem value="job_abc123">job_abc123 (Python, ML)</SelectItem>
                      <SelectItem value="job_def456">job_def456 (JS, WebDev)</SelectItem>
                      <SelectItem value="job_ghi789">job_ghi789 (r/all)</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-48" data-testid="select-time-range">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="day">Past Day</SelectItem>
                      <SelectItem value="week">Past Week</SelectItem>
                      <SelectItem value="month">Past Month</SelectItem>
                      <SelectItem value="quarter">Past Quarter</SelectItem>
                      <SelectItem value="year">Past Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Button 
                  className="bg-reddit hover:bg-reddit-dark"
                  data-testid="button-export-analytics"
                >
                  <i className="fas fa-download mr-2" />
                  Export Report
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analytics Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Posts</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="stat-total-posts">
                      {isLoading ? "..." : data.total_posts.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-file-alt text-blue-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <span className="text-green-600 text-sm">↗ 12.5%</span>
                  <span className="text-gray-500 text-sm ml-1">vs last {timeRange}</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Avg Score</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="stat-avg-score">
                      {isLoading ? "..." : data.avg_score}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-arrow-up text-green-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <span className="text-green-600 text-sm">↗ 8.2%</span>
                  <span className="text-gray-500 text-sm ml-1">vs last {timeRange}</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Engagement Rate</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="stat-engagement-rate">
                      {isLoading ? "..." : `${data.engagement_rate}%`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-chart-pie text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <span className="text-red-600 text-sm">↘ 2.1%</span>
                  <span className="text-gray-500 text-sm ml-1">vs last {timeRange}</span>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Sentiment Score</p>
                    <p className="text-2xl font-bold text-gray-900" data-testid="stat-sentiment-score">
                      {isLoading ? "..." : `+${data.sentiment_score}`}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-reddit bg-opacity-10 rounded-lg flex items-center justify-center">
                    <i className="fas fa-smile text-reddit" />
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <span className="text-green-600 text-sm">↗ 5.8%</span>
                  <span className="text-gray-500 text-sm ml-1">vs last {timeRange}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Posts Over Time Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Posts Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg flex items-center justify-center border-2 border-dashed border-blue-200">
                  <div className="text-center text-blue-600">
                    <i className="fas fa-chart-line text-4xl mb-2" />
                    <p className="text-sm font-medium">Time Series Chart</p>
                    <p className="text-xs text-blue-500">Posts collected over time</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Subreddit Distribution Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Subreddit Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gradient-to-br from-green-50 to-red-50 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-200">
                  <div className="text-center text-gray-600">
                    <i className="fas fa-chart-pie text-4xl mb-2" />
                    <p className="text-sm font-medium">Pie Chart</p>
                    <p className="text-xs text-gray-500">Posts by subreddit</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Top Subreddits */}
            <Card>
              <CardHeader>
                <CardTitle>Top Subreddits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.subreddit_distribution.map((item, index) => (
                    <div key={item.subreddit} className="space-y-2" data-testid={`subreddit-${item.subreddit}`}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-900">r/{item.subreddit}</span>
                        <span className="text-sm font-medium text-gray-900">{item.count.toLocaleString()}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            index === 0 ? 'bg-reddit' : 
                            index === 1 ? 'bg-blue-500' :
                            index === 2 ? 'bg-green-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            {/* Sentiment Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Sentiment Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(data.sentiment_distribution).map(([sentiment, percentage]) => (
                    <div key={sentiment} className="flex justify-between items-center" data-testid={`sentiment-${sentiment}`}>
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-2 ${
                          sentiment === 'positive' ? 'bg-green-500' :
                          sentiment === 'neutral' ? 'bg-blue-500' :
                          sentiment === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                        }`} />
                        <span className="text-sm text-gray-900 capitalize">{sentiment}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{percentage}%</span>
                    </div>
                  ))}
                </div>
                
                {/* Overall Sentiment Score */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-500">Overall Sentiment</p>
                    <p className="text-2xl font-bold text-green-600">+{data.sentiment_score}</p>
                    <p className="text-xs text-gray-500">Moderately Positive</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Trending Keywords */}
            <Card>
              <CardHeader>
                <CardTitle>Trending Keywords</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {data.trending_keywords.map((item, index) => (
                    <div key={item.keyword} className="flex justify-between items-center" data-testid={`keyword-${item.keyword.replace(/\s+/g, '-')}`}>
                      <span className="text-sm text-gray-900">{item.keyword}</span>
                      <Badge className={`${
                        index === 0 ? 'bg-reddit text-white' :
                        index === 1 ? 'bg-blue-100 text-blue-800' :
                        index === 2 ? 'bg-green-100 text-green-800' :
                        index === 3 ? 'bg-purple-100 text-purple-800' :
                        index === 4 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-pink-100 text-pink-800'
                      }`}>
                        {item.count}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Export Section */}
          <Card>
            <CardContent className="p-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Analytics Export</h3>
                  <p className="text-gray-500">Download your analytics data and reports</p>
                </div>
                <div className="flex items-center space-x-3">
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-48" data-testid="select-export-time-range">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="week">Past Week</SelectItem>
                      <SelectItem value="month">Past Month</SelectItem>
                      <SelectItem value="quarter">Past Quarter</SelectItem>
                      <SelectItem value="year">Past Year</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button 
                    className="bg-reddit hover:bg-reddit-dark"
                    data-testid="button-export-report"
                  >
                    <i className="fas fa-download mr-2" />
                    Export Report
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
