import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import SearchResults from "@/components/search/search-results";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { SearchResponse } from "@/lib/types";

const advancedSearchSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  include_keywords: z.string().optional(),
  exclude_keywords: z.string().optional(),
  min_score: z.coerce.number().min(0).optional(),
  max_score: z.coerce.number().min(0).optional(),
  min_upvote_ratio: z.number().min(0).max(100).default(0),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  sort_type: z.enum(["hot", "new", "top", "rising", "controversial"]).default("hot"),
  time_filter: z.enum(["hour", "day", "week", "month", "year", "all"]).default("week"),
  exclude_nsfw: z.boolean().default(true),
  exclude_spoilers: z.boolean().default(false),
  exclude_stickied: z.boolean().default(false),
  self_posts_only: z.boolean().default(false),
  limit: z.coerce.number().min(1).max(1000).default(100),
  include_comments: z.enum(["none", "top", "all"]).default("none"),
});

type AdvancedSearchForm = z.infer<typeof advancedSearchSchema>;

export default function AdvancedSearch() {
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<AdvancedSearchForm>({
    resolver: zodResolver(advancedSearchSchema),
    defaultValues: {
      subreddits: "",
      min_upvote_ratio: 0,
      sort_type: "hot",
      time_filter: "week",
      exclude_nsfw: true,
      exclude_spoilers: false,
      exclude_stickied: false,
      self_posts_only: false,
      limit: 100,
      include_comments: "none",
    },
  });

  const searchMutation = useMutation({
    mutationFn: (data: AdvancedSearchForm) => {
      // Transform form data to match API expectations
      const transformedData = {
        ...data,
        subreddits: data.subreddits.split('\n').map(s => s.trim()).filter(Boolean),
        include_keywords: data.include_keywords ? data.include_keywords.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
        exclude_keywords: data.exclude_keywords ? data.exclude_keywords.split('\n').map(s => s.trim()).filter(Boolean) : undefined,
        min_upvote_ratio: data.min_upvote_ratio / 100, // Convert percentage to decimal
      };
      return api.advancedSearch(transformedData);
    },
    onSuccess: (data) => {
      setSearchResults(data);
      toast({
        title: "Advanced search completed",
        description: `Found ${data.count} posts in ${data.execution_time_ms}ms`,
      });
    },
    onError: (error) => {
      toast({
        title: "Search failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AdvancedSearchForm) => {
    searchMutation.mutate(data);
  };

  const resetForm = () => {
    form.reset();
    setSearchResults(null);
  };

  return (
    <div>
      <Header 
        title="Advanced Search" 
        subtitle="Build complex queries with multiple parameters and filters"
      />
      
      <main className="p-6 max-w-6xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Advanced Search</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                              rows={4}
                              placeholder="python&#10;MachineLearning&#10;javascript&#10;webdev"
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
                          <FormLabel>Include Keywords</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={4}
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
                          <FormLabel>Minimum Upvote Ratio (%)</FormLabel>
                          <FormControl>
                            <div className="px-3">
                              <Slider
                                min={0}
                                max={100}
                                step={5}
                                value={[field.value]}
                                onValueChange={([value]) => field.onChange(value)}
                                data-testid="slider-upvote-ratio"
                              />
                              <div className="flex justify-between text-sm text-gray-500 mt-1">
                                <span>0%</span>
                                <span className="font-medium">{field.value}%</span>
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
                    onClick={resetForm}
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
                    disabled={searchMutation.isPending}
                    data-testid="button-execute-search"
                  >
                    {searchMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Searching...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-search mr-2"></i>
                        Execute Search
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
        
        {searchResults && (
          <div className="mt-6">
            <SearchResults results={searchResults} isLoading={searchMutation.isPending} />
          </div>
        )}
      </main>
    </div>
  );
}
