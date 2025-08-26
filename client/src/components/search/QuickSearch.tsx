import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuickSearch } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import type { PostQueryForm, QueryResponse } from "@/types/api";

const quickSearchSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  keywords: z.string().optional(),
  min_score: z.coerce.number().optional(),
  limit: z.coerce.number().min(1).max(1000).default(50),
  sort_type: z.enum(["hot", "new", "top", "rising", "controversial"]).default("hot"),
  time_filter: z.enum(["hour", "day", "week", "month", "year", "all"]).default("week"),
});

export default function QuickSearch() {
  const [results, setResults] = useState<QueryResponse | null>(null);
  const quickSearchMutation = useQuickSearch();

  const form = useForm<PostQueryForm>({
    resolver: zodResolver(quickSearchSchema),
    defaultValues: {
      subreddits: "",
      keywords: "",
      limit: 50,
      sort_type: "hot",
      time_filter: "week",
    },
  });

  const onSubmit = async (data: PostQueryForm) => {
    try {
      const response = await quickSearchMutation.mutateAsync(data);
      setResults(response);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  return (
    <div className="flex-1">
      <Header title="Quick Search" subtitle="Search Reddit posts with simple parameters" />
      
      <main className="p-6">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Quick Search</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" data-testid="quick-search-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="subreddits"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subreddits *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="python,javascript,webdev" 
                            {...field}
                            data-testid="input-subreddits"
                          />
                        </FormControl>
                        <p className="text-sm text-gray-500">Comma-separated list of subreddit names</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="keywords"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Keywords</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="AI,machine learning,neural networks" 
                            {...field}
                            data-testid="input-keywords"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="min_score"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Score</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="5" 
                            {...field}
                            data-testid="input-min-score"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="limit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Limit</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1" 
                            max="1000" 
                            {...field}
                            data-testid="input-limit"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="sort_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sort Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-sort-type">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="hot">Hot</SelectItem>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="top">Top</SelectItem>
                            <SelectItem value="rising">Rising</SelectItem>
                            <SelectItem value="controversial">Controversial</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="time_filter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Filter</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-time-filter">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="hour">Past Hour</SelectItem>
                            <SelectItem value="day">Past Day</SelectItem>
                            <SelectItem value="week">Past Week</SelectItem>
                            <SelectItem value="month">Past Month</SelectItem>
                            <SelectItem value="year">Past Year</SelectItem>
                            <SelectItem value="all">All Time</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="flex justify-end space-x-3">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={() => {
                      form.reset();
                      setResults(null);
                    }}
                    data-testid="button-clear"
                  >
                    Clear
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={quickSearchMutation.isPending}
                    data-testid="button-search"
                  >
                    {quickSearchMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Searching...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <i className="fas fa-search mr-2" />
                        Search Posts
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
        
        {/* Search Results */}
        {results && (
          <Card className="mt-6 max-w-4xl mx-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Search Results</CardTitle>
                <Badge variant="secondary" data-testid="results-count">
                  {results.count} posts found in {results.execution_time_ms}ms
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {results.results.length === 0 ? (
                <div className="text-center py-8">
                  <i className="fas fa-search text-gray-400 text-3xl mb-3" />
                  <p className="text-gray-600">No posts found matching your criteria</p>
                  <p className="text-sm text-gray-500">Try adjusting your search parameters</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.results.map((post) => (
                    <div 
                      key={post.reddit_id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      data-testid={`search-result-${post.reddit_id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h5 className="font-medium text-gray-900 hover:text-reddit cursor-pointer">
                          {post.title}
                        </h5>
                        <div className="ml-4 text-right flex items-center text-sm text-gray-500">
                          <i className="fas fa-arrow-up text-green-500 mr-1" />
                          <span className="font-medium">{post.score}</span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">
                        <Badge variant="secondary">r/{post.subreddit}</Badge>
                        <span className="mx-2">•</span>
                        <span>u/{post.author}</span>
                        <span className="mx-2">•</span>
                        <span>{new Date(post.created_utc).toLocaleString()}</span>
                      </div>
                      {post.selftext && (
                        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                          {post.selftext.substring(0, 200)}
                          {post.selftext.length > 200 && "..."}
                        </p>
                      )}
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <i className="fas fa-comment mr-1" />
                          {post.num_comments} comments
                        </span>
                        <span className="flex items-center">
                          <i className="fas fa-percentage mr-1" />
                          {Math.round(post.upvote_ratio * 100)}% upvoted
                        </span>
                        {post.sentiment_label && (
                          <Badge 
                            variant={post.sentiment_score! > 0 ? "default" : post.sentiment_score! < 0 ? "destructive" : "secondary"}
                          >
                            {post.sentiment_label}
                          </Badge>
                        )}
                        <a 
                          href={`https://reddit.com${post.permalink}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-reddit hover:underline"
                        >
                          View on Reddit
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
