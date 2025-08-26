import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Loader2 } from "lucide-react";
import { useQuickSearch } from "@/hooks/use-api";
import { PostQueryForm } from "@/lib/types";
import { SearchResults } from "./search-results";
import { useToast } from "@/hooks/use-toast";

export function QuickSearch() {
  const [formData, setFormData] = useState<PostQueryForm>({
    subreddits: "",
    keywords: "",
    min_score: undefined,
    limit: 50,
    sort_type: "hot",
    time_filter: "week",
  });

  const { mutate: search, data: results, isPending } = useQuickSearch();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.subreddits.trim()) {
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

  const handleClear = () => {
    setFormData({
      subreddits: "",
      keywords: "",
      min_score: undefined,
      limit: 50,
      sort_type: "hot",
      time_filter: "week",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Quick Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subreddits">Subreddits *</Label>
                <Input
                  id="subreddits"
                  placeholder="python,MachineLearning,javascript"
                  value={formData.subreddits}
                  onChange={(e) => setFormData({ ...formData, subreddits: e.target.value })}
                  required
                  data-testid="input-subreddits"
                />
                <p className="text-sm text-gray-500">Comma-separated list of subreddit names</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords</Label>
                <Input
                  id="keywords"
                  placeholder="AI,neural networks,machine learning"
                  value={formData.keywords}
                  onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                  data-testid="input-keywords"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="min_score">Min Score</Label>
                <Input
                  id="min_score"
                  type="number"
                  placeholder="5"
                  min="0"
                  value={formData.min_score || ""}
                  onChange={(e) => setFormData({ ...formData, min_score: e.target.value ? parseInt(e.target.value) : undefined })}
                  data-testid="input-min-score"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="limit">Limit</Label>
                <Input
                  id="limit"
                  type="number"
                  min="1"
                  max="1000"
                  value={formData.limit}
                  onChange={(e) => setFormData({ ...formData, limit: parseInt(e.target.value) || 50 })}
                  data-testid="input-limit"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Sort Type</Label>
                <Select value={formData.sort_type} onValueChange={(value: any) => setFormData({ ...formData, sort_type: value })}>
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
                <Label>Time Filter</Label>
                <Select value={formData.time_filter} onValueChange={(value: any) => setFormData({ ...formData, time_filter: value })}>
                  <SelectTrigger data-testid="select-time-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hour">Hour</SelectItem>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="month">Month</SelectItem>
                    <SelectItem value="year">Year</SelectItem>
                    <SelectItem value="all">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Button type="button" variant="outline" onClick={handleClear} data-testid="button-clear">
                Clear
              </Button>
              <Button type="submit" disabled={isPending} data-testid="button-search">
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                <Search className="w-4 h-4 mr-2" />
                Search Posts
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {results && <SearchResults results={results} />}
    </div>
  );
}
