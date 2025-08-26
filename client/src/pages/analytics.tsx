import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCard from "@/components/dashboard/stats-card";
import ChartPlaceholder from "@/components/analytics/chart-placeholder";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";

export default function Analytics() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: () => api.getAnalytics(),
  });

  return (
    <div>
      <Header 
        title="Analytics Dashboard" 
        subtitle="Insights and trends from your Reddit data"
      />
      
      <main className="p-6 max-w-7xl mx-auto space-y-6">
        {/* Analytics Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Total Posts"
            value={isLoading ? "..." : "25,647"}
            icon="fas fa-file-alt"
            iconColor="bg-blue-100 text-blue-600"
            change={{ value: "12.5%", trend: "up" }}
          />
          <StatsCard
            title="Avg Score"
            value={isLoading ? "..." : "127"}
            icon="fas fa-arrow-up"
            iconColor="bg-green-100 text-green-600"
            change={{ value: "8.2%", trend: "up" }}
          />
          <StatsCard
            title="Engagement Rate"
            value={isLoading ? "..." : "3.4%"}
            icon="fas fa-chart-pie"
            iconColor="bg-purple-100 text-purple-600"
            change={{ value: "2.1%", trend: "down" }}
          />
          <StatsCard
            title="Sentiment Score"
            value={isLoading ? "..." : "+0.24"}
            icon="fas fa-smile"
            iconColor="bg-orange-100 text-orange-600"
            change={{ value: "5.8%", trend: "up" }}
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartPlaceholder
            title="Posts Over Time"
            description="Posts collected per day"
            icon="fas fa-chart-line"
            gradient="bg-gradient-to-br from-blue-50 to-indigo-100"
          />
          <ChartPlaceholder
            title="Subreddit Distribution"
            description="Posts by subreddit"
            icon="fas fa-chart-pie"
            gradient="bg-gradient-to-br from-green-50 to-red-50"
          />
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Top Subreddits */}
          <Card>
            <CardHeader>
              <CardTitle>Top Subreddits</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: "r/python", count: 3247, percentage: 85 },
                { name: "r/javascript", count: 2891, percentage: 76 },
                { name: "r/MachineLearning", count: 2156, percentage: 56 },
                { name: "r/webdev", count: 1823, percentage: 48 },
              ].map((subreddit) => (
                <div key={subreddit.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-900" data-testid={`subreddit-${subreddit.name}`}>
                      {subreddit.name}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{subreddit.count.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full"
                      style={{ width: `${subreddit.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          
          {/* Sentiment Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Distribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Positive", percentage: 42, color: "bg-green-500" },
                { label: "Neutral", percentage: 35, color: "bg-blue-500" },
                { label: "Negative", percentage: 18, color: "bg-red-500" },
                { label: "Unknown", percentage: 5, color: "bg-gray-400" },
              ].map((sentiment) => (
                <div key={sentiment.label} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <div className={`w-3 h-3 ${sentiment.color} rounded-full mr-2`}></div>
                    <span className="text-sm text-gray-900">{sentiment.label}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900" data-testid={`sentiment-${sentiment.label.toLowerCase()}`}>
                    {sentiment.percentage}%
                  </span>
                </div>
              ))}
              
              {/* Overall Sentiment Score */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Overall Sentiment</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="overall-sentiment">+0.24</p>
                  <p className="text-xs text-gray-500">Moderately Positive</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Top Keywords */}
          <Card>
            <CardHeader>
              <CardTitle>Trending Keywords</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { keyword: "machine learning", count: 847, color: "bg-orange-100 text-orange-600" },
                { keyword: "async/await", count: 623, color: "bg-blue-100 text-blue-600" },
                { keyword: "neural networks", count: 456, color: "bg-green-100 text-green-600" },
                { keyword: "react hooks", count: 389, color: "bg-purple-100 text-purple-600" },
                { keyword: "api design", count: 234, color: "bg-yellow-100 text-yellow-600" },
                { keyword: "deployment", count: 187, color: "bg-pink-100 text-pink-600" },
              ].map((keyword) => (
                <div key={keyword.keyword} className="flex justify-between items-center">
                  <span className="text-sm text-gray-900" data-testid={`keyword-${keyword.keyword.replace(/\s+/g, '-')}`}>
                    {keyword.keyword}
                  </span>
                  <span className={`px-2 py-1 ${keyword.color} text-xs rounded-full`}>
                    {keyword.count}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Export and Actions */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Analytics Export</h3>
                <p className="text-gray-500">Download your analytics data and reports</p>
              </div>
              <div className="flex items-center space-x-3">
                <Select defaultValue="week">
                  <SelectTrigger className="w-40" data-testid="select-export-timerange">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Past Week</SelectItem>
                    <SelectItem value="month">Past Month</SelectItem>
                    <SelectItem value="quarter">Past Quarter</SelectItem>
                    <SelectItem value="year">Past Year</SelectItem>
                  </SelectContent>
                </Select>
                <Button data-testid="button-export-analytics">
                  <i className="fas fa-download mr-2"></i>Export Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
