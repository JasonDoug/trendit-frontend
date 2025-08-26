import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface DataFiltersProps {
  onFiltersChange: (filters: any) => void;
}

export default function DataFilters({ onFiltersChange }: DataFiltersProps) {
  const [filters, setFilters] = useState({
    jobId: "",
    subreddit: "",
    minScore: "",
    dateFrom: "",
    dateTo: "",
    contentTypes: {
      textPosts: true,
      linkPosts: true,
      videoPosts: false,
    },
  });

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleContentTypeChange = (type: string, checked: boolean) => {
    const newContentTypes = { ...filters.contentTypes, [type]: checked };
    const newFilters = { ...filters, contentTypes: newContentTypes };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const resetFilters = () => {
    const resetFilters = {
      jobId: "",
      subreddit: "",
      minScore: "",
      dateFrom: "",
      dateTo: "",
      contentTypes: {
        textPosts: true,
        linkPosts: true,
        videoPosts: false,
      },
    };
    setFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-reddit-dark mb-4">Filters</h3>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-reddit-dark mb-2">Job Source</label>
          <Select value={filters.jobId} onValueChange={(value) => handleFilterChange("jobId", value)} data-testid="select-job-filter">
            <SelectTrigger>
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
          <label className="block text-sm font-medium text-reddit-dark mb-2">Subreddit</label>
          <Select value={filters.subreddit} onValueChange={(value) => handleFilterChange("subreddit", value)} data-testid="select-subreddit-filter">
            <SelectTrigger>
              <SelectValue placeholder="All Subreddits" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Subreddits</SelectItem>
              <SelectItem value="python">r/python</SelectItem>
              <SelectItem value="MachineLearning">r/MachineLearning</SelectItem>
              <SelectItem value="javascript">r/javascript</SelectItem>
              <SelectItem value="reactjs">r/reactjs</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-reddit-dark mb-2">Min Score</label>
          <Input
            type="number"
            placeholder="0"
            value={filters.minScore}
            onChange={(e) => handleFilterChange("minScore", e.target.value)}
            data-testid="input-min-score-filter"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-reddit-dark mb-2">Date Range</label>
          <div className="space-y-2">
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
              data-testid="input-date-from-filter"
            />
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => handleFilterChange("dateTo", e.target.value)}
              data-testid="input-date-to-filter"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-reddit-dark mb-2">Content Type</label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={filters.contentTypes.textPosts}
                onCheckedChange={(checked) => handleContentTypeChange("textPosts", !!checked)}
                data-testid="checkbox-text-posts"
              />
              <label className="text-sm text-reddit-dark">Text Posts</label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={filters.contentTypes.linkPosts}
                onCheckedChange={(checked) => handleContentTypeChange("linkPosts", !!checked)}
                data-testid="checkbox-link-posts"
              />
              <label className="text-sm text-reddit-dark">Link Posts</label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                checked={filters.contentTypes.videoPosts}
                onCheckedChange={(checked) => handleContentTypeChange("videoPosts", !!checked)}
                data-testid="checkbox-video-posts"
              />
              <label className="text-sm text-reddit-dark">Video Posts</label>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <Button onClick={() => onFiltersChange(filters)} className="w-full" data-testid="button-apply-filters">
            Apply Filters
          </Button>
          <Button variant="outline" onClick={resetFilters} className="w-full" data-testid="button-reset-filters">
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
