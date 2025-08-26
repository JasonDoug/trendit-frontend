import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DataTableProps {
  filters: any;
}

export default function DataTable({ filters }: DataTableProps) {
  const [sortBy, setSortBy] = useState("created_utc");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // This would be replaced with actual API call based on filters
  const { data: posts, isLoading } = useQuery({
    queryKey: ["data-explorer", filters, sortBy, sortOrder],
    queryFn: async () => {
      // Simulated API call - replace with actual implementation
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        results: [],
        count: 0,
      };
    },
  });

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case "positive": return "text-green-600";
      case "negative": return "text-red-600";
      case "neutral": return "text-blue-600";
      default: return "text-gray-600";
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case "positive": return "w-2 h-2 bg-green-500 rounded-full";
      case "negative": return "w-2 h-2 bg-red-500 rounded-full";
      case "neutral": return "w-2 h-2 bg-blue-500 rounded-full";
      default: return "w-2 h-2 bg-gray-400 rounded-full";
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-4 bg-gray-300 rounded flex-1"></div>
                <div className="h-4 bg-gray-300 rounded w-20"></div>
                <div className="h-4 bg-gray-300 rounded w-16"></div>
                <div className="h-4 bg-gray-300 rounded w-12"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-semibold text-reddit-dark">Collected Data</h3>
            <p className="text-reddit-gray mt-1" data-testid="data-count">
              {posts?.count ? `Showing ${posts.count} posts` : "No data available"}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={sortBy} onValueChange={setSortBy} data-testid="select-sort-by">
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_utc">Sort by Date</SelectItem>
                <SelectItem value="score">Sort by Score</SelectItem>
                <SelectItem value="num_comments">Sort by Comments</SelectItem>
                <SelectItem value="upvote_ratio">Sort by Upvote Ratio</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              data-testid="button-sort-order"
            >
              <i className={`fas fa-sort-${sortOrder === "asc" ? "up" : "down"}`}></i>
            </Button>
            <Button data-testid="button-export-data">
              <i className="fas fa-download mr-2"></i>Export
            </Button>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Post</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Subreddit</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Score</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Comments</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Sentiment</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {(!posts?.results || posts.results.length === 0) ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <div className="text-reddit-gray">
                    <i className="fas fa-database text-3xl mb-2"></i>
                    <p>No data available</p>
                    <p className="text-sm mt-1">Try adjusting your filters or create a new collection job</p>
                  </div>
                </td>
              </tr>
            ) : (
              posts.results.map((post: any) => (
                <tr key={post.id} className="hover:bg-gray-50" data-testid={`data-row-${post.id}`}>
                  <td className="px-6 py-4">
                    <div className="max-w-sm">
                      <p className="text-sm font-medium text-reddit-dark truncate">{post.title}</p>
                      <p className="text-xs text-reddit-gray">by u/{post.author}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      r/{post.subreddit}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-reddit-dark">
                    ↑ {post.score}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-reddit-dark">
                    💬 {post.num_comments}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-reddit-gray">
                    {new Date(post.created_utc).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className={getSentimentIcon(post.sentiment_label)}></div>
                      <span className={`ml-2 text-sm ${getSentimentColor(post.sentiment_label)}`}>
                        {post.sentiment_label || "Unknown"}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {posts?.results && posts.results.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="text-sm text-reddit-gray">
            Showing 1 to 50 of {posts.count} posts
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" data-testid="button-previous-page">Previous</Button>
            <Button variant="outline" size="sm" className="bg-reddit-orange text-white" data-testid="button-page-1">1</Button>
            <Button variant="outline" size="sm" data-testid="button-page-2">2</Button>
            <Button variant="outline" size="sm" data-testid="button-page-3">3</Button>
            <Button variant="outline" size="sm" data-testid="button-next-page">Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
