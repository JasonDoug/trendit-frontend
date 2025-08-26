import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import SearchResults from "@/components/search/search-results";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { SearchResponse } from "@/lib/types";

const quickSearchSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  keywords: z.string().optional(),
  min_score: z.coerce.number().min(0).optional(),
  limit: z.coerce.number().min(1).max(1000).default(50),
  sort_type: z.enum(["hot", "new", "top", "rising", "controversial"]).default("hot"),
  time_filter: z.enum(["hour", "day", "week", "month", "year", "all"]).default("week"),
});

type QuickSearchForm = z.infer<typeof quickSearchSchema>;

export default function QuickSearch() {
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<QuickSearchForm>({
    resolver: zodResolver(quickSearchSchema),
    defaultValues: {
      subreddits: "",
      keywords: "",
      limit: 50,
      sort_type: "hot",
      time_filter: "week",
    },
  });

  const searchMutation = useMutation({
    mutationFn: api.quickSearch,
    onSuccess: (data) => {
      setSearchResults(data);
      toast({
        title: "Search completed",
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

  const onSubmit = (data: QuickSearchForm) => {
    searchMutation.mutate(data);
  };

  const clearForm = () => {
    form.reset();
    setSearchResults(null);
  };

  return (
    <div>
      <Header 
        title="Quick Search" 
        subtitle="Search Reddit posts instantly with simple parameters"
      />
      
      <main className="p-6 max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Quick Search</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                    onClick={clearForm}
                    data-testid="button-clear"
                  >
                    Clear
                  </Button>
                  <Button
                    type="submit"
                    disabled={searchMutation.isPending}
                    data-testid="button-search"
                  >
                    {searchMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Searching...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-search mr-2"></i>
                        Search Posts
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
