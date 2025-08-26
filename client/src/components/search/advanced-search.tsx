import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { SlidersHorizontal, Search, Loader2 } from "lucide-react";
import { useAdvancedSearch } from "@/hooks/use-api";
import { AdvancedSearchForm } from "@/lib/types";
import { SearchResults } from "./search-results";
import { useToast } from "@/hooks/use-toast";

export function AdvancedSearch() {
  const [formData, setFormData] = useState<AdvancedSearchForm>({
    subreddits: [],
    includeKeywords: [],
    excludeKeywords: [],
    minScore: undefined,
    maxScore: undefined,
    minUpvoteRatio: 0,
    minComments: undefined,
    dateFrom: undefined,
    dateTo: undefined,
    sortType: "hot",
    timeFilter: "week",
    excludeNsfw: true,
    excludeSpoilers: false,
    excludeStickied: false,
    selfPostsOnly: false,
    limit: 100,
  });

  const { mutate: search, data: results, isPending } = useAdvancedSearch();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subreddits.length) {
      toast({
        title: "Error",
        description: "Please enter at least one subreddit",
        variant: "destructive",
      });
      return;
    }

    search(formData, {
      onError: (error) => {
        toast({
          title: "Search Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const handleSubredditsChange = (value: string) => {
    const subreddits = value.split('\n').filter(s => s.trim()).map(s => s.trim());
    setFormData({ ...formData, subreddits });
  };

  const handleKeywordsChange = (value: string, type: 'include' | 'exclude') => {
    const keywords = value.split('\n').filter(k => k.trim()).map(k => k.trim());
    if (type === 'include') {
      setFormData({ ...formData, includeKeywords: keywords });
    } else {
      setFormData({ ...formData, excludeKeywords: keywords });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5" />
            Advanced Search
          </CardTitle>
          <p className="text-sm text-gray-500">Build complex queries with multiple parameters and filters</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Target Selection */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">Target Selection</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="subreddits">Subreddits *</Label>
                  <Textarea
                    id="subreddits"
                    rows={3}
                    placeholder="python&#10;MachineLearning&#10;javascript"
                    value={formData.subreddits.join('\n')}
                    onChange={(e) => handleSubredditsChange(e.target.value)}
                    data-testid="textarea-subreddits"
                  />
                  <p className="text-sm text-gray-500">One subreddit per line</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="includeKeywords">Include Keywords</Label>
                  <Textarea
                    id="includeKeywords"
                    rows={3}
                    placeholder="machine learning&#10;artificial intelligence"
                    value={formData.includeKeywords?.join('\n') || ''}
                    onChange={(e) => handleKeywordsChange(e.target.value, 'include')}
                    data-testid="textarea-include-keywords"
                  />
                  <p className="text-sm text-gray-500">One keyword per line</p>
                </div>
              </div>
            </div>

            {/* Scoring & Engagement */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">Scoring & Engagement</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="minScore">Minimum Score</Label>
                  <Input
                    id="minScore"
                    type="number"
                    placeholder="5"
                    value={formData.minScore || ""}
                    onChange={(e) => setFormData({ ...formData, minScore: e.target.value ? parseInt(e.target.value) : undefined })}
                    data-testid="input-min-score"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Upvote Ratio (%)</Label>
                  <div className="px-3 py-2">
                    <Slider
                      value={[formData.minUpvoteRatio * 100]}
                      onValueChange={([value]) => setFormData({ ...formData, minUpvoteRatio: value / 100 })}
                      max={100}
                      step={1}
                      className="w-full"
                      data-testid="slider-upvote-ratio"
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                      <span>0%</span>
                      <span>{Math.round(formData.minUpvoteRatio * 100)}%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="minComments">Min Comments</Label>
                  <Input
                    id="minComments"
                    type="number"
                    placeholder="10"
                    value={formData.minComments || ""}
                    onChange={(e) => setFormData({ ...formData, minComments: e.target.value ? parseInt(e.target.value) : undefined })}
                    data-testid="input-min-comments"
                  />
                </div>
              </div>
            </div>

            {/* Time Range */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">Time Range</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="dateFrom">From Date</Label>
                  <Input
                    id="dateFrom"
                    type="datetime-local"
                    value={formData.dateFrom || ""}
                    onChange={(e) => setFormData({ ...formData, dateFrom: e.target.value || undefined })}
                    data-testid="input-date-from"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="dateTo">To Date</Label>
                  <Input
                    id="dateTo"
                    type="datetime-local"
                    value={formData.dateTo || ""}
                    onChange={(e) => setFormData({ ...formData, dateTo: e.target.value || undefined })}
                    data-testid="input-date-to"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Time Filter</Label>
                  <Select value={formData.timeFilter} onValueChange={(value: any) => setFormData({ ...formData, timeFilter: value })}>
                    <SelectTrigger data-testid="select-time-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hour">Past Hour</SelectItem>
                      <SelectItem value="day">Past Day</SelectItem>
                      <SelectItem value="week">Past Week</SelectItem>
                      <SelectItem value="month">Past Month</SelectItem>
                      <SelectItem value="year">Past Year</SelectItem>
                      <SelectItem value="all">All Time</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Content Filters */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">Content Filters</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="excludeNsfw"
                    checked={formData.excludeNsfw}
                    onCheckedChange={(checked) => setFormData({ ...formData, excludeNsfw: !!checked })}
                    data-testid="checkbox-exclude-nsfw"
                  />
                  <Label htmlFor="excludeNsfw">Exclude NSFW</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="excludeSpoilers"
                    checked={formData.excludeSpoilers}
                    onCheckedChange={(checked) => setFormData({ ...formData, excludeSpoilers: !!checked })}
                    data-testid="checkbox-exclude-spoilers"
                  />
                  <Label htmlFor="excludeSpoilers">Exclude Spoilers</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="excludeStickied"
                    checked={formData.excludeStickied}
                    onCheckedChange={(checked) => setFormData({ ...formData, excludeStickied: !!checked })}
                    data-testid="checkbox-exclude-stickied"
                  />
                  <Label htmlFor="excludeStickied">Exclude Stickied</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="selfPostsOnly"
                    checked={formData.selfPostsOnly}
                    onCheckedChange={(checked) => setFormData({ ...formData, selfPostsOnly: !!checked })}
                    data-testid="checkbox-self-posts-only"
                  />
                  <Label htmlFor="selfPostsOnly">Text Posts Only</Label>
                </div>
              </div>
            </div>

            {/* Sorting & Limits */}
            <div>
              <h4 className="text-md font-semibold text-gray-900 mb-4">Sorting & Limits</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>Sort Type</Label>
                  <Select value={formData.sortType} onValueChange={(value: any) => setFormData({ ...formData, sortType: value })}>
                    <SelectTrigger data-testid="select-sort-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hot">Hot</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="top">Top</SelectItem>
                      <SelectItem value="rising">Rising</SelectItem>
                      <SelectItem value="controversial">Controversial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="limit">Results Limit</Label>
                  <Input
                    id="limit"
                    type="number"
                    min="1"
                    max="1000"
                    value={formData.limit}
                    onChange={(e) => setFormData({ ...formData, limit: parseInt(e.target.value) || 100 })}
                    data-testid="input-limit"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={() => setFormData({
                subreddits: [],
                includeKeywords: [],
                excludeKeywords: [],
                minScore: undefined,
                maxScore: undefined,
                minUpvoteRatio: 0,
                minComments: undefined,
                dateFrom: undefined,
                dateTo: undefined,
                sortType: "hot",
                timeFilter: "week",
                excludeNsfw: true,
                excludeSpoilers: false,
                excludeStickied: false,
                selfPostsOnly: false,
                limit: 100,
              })}>
                Reset Form
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-advanced-search">
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Search className="w-4 h-4 mr-2" />
                Execute Search
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {results && <SearchResults results={results} />}
    </div>
  );
}
