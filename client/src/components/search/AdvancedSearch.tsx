import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useAdvancedSearch } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import type { QueryResponse } from "@/types/api";

const advancedSearchSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  include_keywords: z.string().optional(),
  exclude_keywords: z.string().optional(),
  min_score: z.coerce.number().optional(),
  max_score: z.coerce.number().optional(),
  min_upvote_ratio: z.number().min(0).max(100).default(0),
  min_comments: z.coerce.number().optional(),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  time_filter: z.enum(["hour", "day", "week", "month", "year", "all"]).default("week"),
  exclude_nsfw: z.boolean().default(true),
  exclude_spoilers: z.boolean().default(false),
  exclude_stickied: z.boolean().default(false),
  self_posts_only: z.boolean().default(false),
  sort_type: z.enum(["hot", "new", "top", "rising", "controversial"]).default("hot"),
  limit: z.coerce.number().min(1).max(1000).default(100),
  include_comments: z.enum(["none", "top", "all"]).default("none"),
});

type AdvancedSearchForm = z.infer<typeof advancedSearchSchema>;

export default function AdvancedSearch() {
  const [results, setResults] = useState<QueryResponse | null>(null);
  const [upvoteRatio, setUpvoteRatio] = useState([0]);
  const advancedSearchMutation = useAdvancedSearch();

  const form = useForm<AdvancedSearchForm>({
    resolver: zodResolver(advancedSearchSchema),
    defaultValues: {
      subreddits: "",
      min_upvote_ratio: 0,
      time_filter: "week",
      exclude_nsfw: true,
      exclude_spoilers: false,
      exclude_stickied: false,
      self_posts_only: false,
      sort_type: "hot",
      limit: 100,
      include_comments: "none",
    },
  });

  const onSubmit = async (data: AdvancedSearchForm) => {
    try {
      // Convert form data to API format
      const apiData = {
        ...data,
        subreddits: data.subreddits.split('\n').map(s => s.trim()).filter(Boolean),
        include_keywords: data.include_keywords?.split('\n').map(s => s.trim()).filter(Boolean),
        exclude_keywords: data.exclude_keywords?.split('\n').map(s => s.trim()).filter(Boolean),
        min_upvote_ratio: data.min_upvote_ratio / 100, // Convert percentage to decimal
      };
      
      const response = await advancedSearchMutation.mutateAsync(apiData);
      setResults(response);
    } catch (error) {
      console.error("Advanced search failed:", error);
    }
  };

  const handleReset = () => {
    form.reset();
    setResults(null);
    setUpvoteRatio([0]);
  };

  return (
    <div className="flex-1">
      <Header title="Advanced Search" subtitle="Build complex queries with multiple parameters and filters" />
      
      <main className="p-6">
        <Card className="max-w-6xl mx-auto">
          <CardHeader>
            <CardTitle>Advanced Search</CardTitle>
            <p className="text-gray-500">Build complex queries with multiple parameters and filters</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" data-testid="advanced-search-form">
                {/* Target Selection */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Target Selection</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="subreddits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subreddits *</FormLabel>
                          <FormControl>
                            <Textarea 
                              rows={3}
                              placeholder="python&#10;javascript&#10;webdev&#10;MachineLearning"
                              {...field}
                              data-testid="textarea-subreddits"
                            />
                          </FormControl>
                          <p className="text-sm text-gray-500">One subreddit per line</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="include_keywords"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Keywords (Include)</FormLabel>
                          <FormControl>
                            <Textarea 
                              rows={3}
                              placeholder="machine learning&#10;artificial intelligence&#10;neural networks"
                              {...field}
                              data-testid="textarea-include-keywords"
                            />
                          </FormControl>
                          <p className="text-sm text-gray-500">One keyword per line</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Scoring & Engagement */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Scoring & Engagement</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                      name="max_score"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Score</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="No limit" 
                              {...field}
                              data-testid="input-max-score"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="min_upvote_ratio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Upvote Ratio (%)</FormLabel>
                          <FormControl>
                            <div className="px-3 py-2">
                              <Slider
                                min={0}
                                max={100}
                                step={1}
                                value={[field.value]}
                                onValueChange={(value) => {
                                  field.onChange(value[0]);
                                  setUpvoteRatio(value);
                                }}
                                data-testid="slider-upvote-ratio"
                              />
                              <div className="flex justify-between text-sm text-gray-500 mt-1">
                                <span>0%</span>
                                <span>{field.value}%</span>
                                <span>100%</span>
                              </div>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Time Range */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Time Range</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="date_from"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From Date</FormLabel>
                          <FormControl>
                            <Input 
                              type="datetime-local" 
                              {...field}
                              data-testid="input-date-from"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="date_to"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>To Date</FormLabel>
                          <FormControl>
                            <Input 
                              type="datetime-local" 
                              {...field}
                              data-testid="input-date-to"
                            />
                          </FormControl>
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
                </div>

                {/* Content Filters */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Content Filters</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <FormField
                      control={form.control}
                      name="exclude_nsfw"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-exclude-nsfw"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Exclude NSFW</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="exclude_spoilers"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-exclude-spoilers"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Exclude Spoilers</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="exclude_stickied"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-exclude-stickied"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Exclude Stickied</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="self_posts_only"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-self-posts-only"
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Text Posts Only</FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Sorting & Limits */}
                <div>
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Sorting & Limits</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                      name="limit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Results Limit</FormLabel>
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
                      name="include_comments"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Include Comments</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-include-comments">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Comments</SelectItem>
                              <SelectItem value="top">Top Comments Only</SelectItem>
                              <SelectItem value="all">All Comments</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleReset}
                    data-testid="button-reset"
                  >
                    Reset Form
                  </Button>
                  <Button 
                    type="button"
                    variant="outline"
                    data-testid="button-save-template"
                  >
                    Save as Template
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={advancedSearchMutation.isPending}
                    className="bg-reddit hover:bg-reddit-dark"
                    data-testid="button-execute-search"
                  >
                    {advancedSearchMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Searching...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <i className="fas fa-search mr-2" />
                        Execute Search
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
          <Card className="mt-6 max-w-6xl mx-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Advanced Search Results</CardTitle>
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
                            {post.sentiment_label} ({post.sentiment_score?.toFixed(2)})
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
