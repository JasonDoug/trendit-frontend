import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Plus, Loader2 } from "lucide-react";
import { useCreateCollectionJob } from "@/hooks/use-api";
import { CollectionJobForm } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";

export function JobCreator() {
  const [formData, setFormData] = useState<CollectionJobForm>({
    subreddits: [],
    sort_types: ["hot"],
    time_filters: ["week"],
    post_limit: 1000,
    comment_limit: 50,
    max_comment_depth: 3,
    keywords: [],
    min_score: 0,
    min_upvote_ratio: 0,
    exclude_nsfw: true,
    anonymize_users: true,
  });

  const { mutate: createJob, isPending } = useCreateCollectionJob();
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

    createJob(formData, {
      onSuccess: (data) => {
        toast({
          title: "Job Created Successfully",
          description: `Collection job ${data.job_id} has been created and queued for processing.`,
        });
        // Reset form
        setFormData({
          subreddits: [],
          sort_types: ["hot"],
          time_filters: ["week"],
          post_limit: 1000,
          comment_limit: 50,
          max_comment_depth: 3,
          keywords: [],
          min_score: 0,
          min_upvote_ratio: 0,
          exclude_nsfw: true,
          anonymize_users: true,
        });
      },
      onError: (error) => {
        toast({
          title: "Failed to Create Job",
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

  const handleKeywordsChange = (value: string) => {
    const keywords = value.split('\n').filter(k => k.trim()).map(k => k.trim());
    setFormData({ ...formData, keywords });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create Collection Job
        </CardTitle>
        <p className="text-sm text-gray-500">Set up background data collection with persistent storage</p>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Step 1: Target Selection */}
          <div className="border-l-4 border-blue-500 pl-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Step 1: Target Selection</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="subreddits">Subreddits *</Label>
                <Textarea
                  id="subreddits"
                  rows={4}
                  placeholder="Enter subreddit names (one per line)&#10;python&#10;MachineLearning&#10;javascript&#10;webdev"
                  value={formData.subreddits.join('\n')}
                  onChange={(e) => handleSubredditsChange(e.target.value)}
                  data-testid="textarea-job-subreddits"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="keywords">Keywords (Optional)</Label>
                <Textarea
                  id="keywords"
                  rows={4}
                  placeholder="Enter keywords to filter posts (one per line)&#10;machine learning&#10;artificial intelligence&#10;deep learning"
                  value={formData.keywords?.join('\n') || ''}
                  onChange={(e) => handleKeywordsChange(e.target.value)}
                  data-testid="textarea-job-keywords"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Collection Parameters */}
          <div className="border-l-4 border-green-500 pl-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Step 2: Collection Parameters</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="postLimit">Post Limit</Label>
                <Input
                  id="postLimit"
                  type="number"
                  min="1"
                  max="10000"
                  value={formData.post_limit}
                  onChange={(e) => setFormData({ ...formData, post_limit: parseInt(e.target.value) || 1000 })}
                  data-testid="input-post-limit"
                />
                <p className="text-xs text-gray-500">Max: 10,000 posts</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="commentLimit">Comment Limit</Label>
                <Input
                  id="commentLimit"
                  type="number"
                  min="0"
                  max="1000"
                  value={formData.comment_limit}
                  onChange={(e) => setFormData({ ...formData, comment_limit: parseInt(e.target.value) || 50 })}
                  data-testid="input-comment-limit"
                />
                <p className="text-xs text-gray-500">Per post, max: 1,000</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="commentDepth">Comment Depth</Label>
                <Input
                  id="commentDepth"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.max_comment_depth}
                  onChange={(e) => setFormData({ ...formData, max_comment_depth: parseInt(e.target.value) || 3 })}
                  data-testid="input-comment-depth"
                />
                <p className="text-xs text-gray-500">Max depth: 10 levels</p>
              </div>
            </div>
          </div>

          {/* Step 3: Filtering */}
          <div className="border-l-4 border-yellow-500 pl-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Step 3: Filtering</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="minScore">Minimum Score</Label>
                <Input
                  id="minScore"
                  type="number"
                  min="0"
                  value={formData.min_score}
                  onChange={(e) => setFormData({ ...formData, min_score: parseInt(e.target.value) || 0 })}
                  data-testid="input-job-min-score"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Min Upvote Ratio ({Math.round(formData.min_upvote_ratio * 100)}%)</Label>
                <div className="px-3 py-2">
                  <Slider
                    value={[formData.min_upvote_ratio * 100]}
                    onValueChange={([value]) => setFormData({ ...formData, min_upvote_ratio: value / 100 })}
                    max={100}
                    step={1}
                    className="w-full"
                    data-testid="slider-job-upvote-ratio"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Label className="text-sm font-medium text-gray-700 mb-3 block">Sort Types</Label>
              <div className="flex flex-wrap gap-2">
                {["hot", "new", "top", "rising", "controversial"].map((sortType) => (
                  <div key={sortType} className="flex items-center space-x-2">
                    <Checkbox
                      id={`sort-${sortType}`}
                      checked={formData.sort_types.includes(sortType as any)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({ ...formData, sort_types: [...formData.sort_types, sortType as any] });
                        } else {
                          setFormData({ ...formData, sort_types: formData.sort_types.filter(s => s !== sortType) });
                        }
                      }}
                      data-testid={`checkbox-sort-${sortType}`}
                    />
                    <Label htmlFor={`sort-${sortType}`} className="capitalize">{sortType}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step 4: Options */}
          <div className="border-l-4 border-purple-500 pl-4">
            <h4 className="text-md font-semibold text-gray-900 mb-4">Step 4: Options</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="excludeNsfw"
                  checked={formData.exclude_nsfw}
                  onCheckedChange={(checked) => setFormData({ ...formData, exclude_nsfw: !!checked })}
                  data-testid="checkbox-job-exclude-nsfw"
                />
                <Label htmlFor="excludeNsfw">Exclude NSFW content</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="anonymizeUsers"
                  checked={formData.anonymize_users}
                  onCheckedChange={(checked) => setFormData({ ...formData, anonymize_users: !!checked })}
                  data-testid="checkbox-job-anonymize-users"
                />
                <Label htmlFor="anonymizeUsers">Anonymize usernames</Label>
              </div>
            </div>
          </div>

          {/* Job Preview */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h5 class="text-sm font-medium text-gray-900 mb-2">Job Preview</h5>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span class="text-gray-500">Subreddits:</span>
                <span class="font-medium text-gray-900 ml-1">{formData.subreddits.length}</span>
              </div>
              <div>
                <span class="text-gray-500">Post Limit:</span>
                <span class="font-medium text-gray-900 ml-1">{formData.post_limit.toLocaleString()}</span>
              </div>
              <div>
                <span class="text-gray-500">Comment Limit:</span>
                <span class="font-medium text-gray-900 ml-1">{formData.comment_limit}</span>
              </div>
              <div>
                <span class="text-gray-500">Est. Time:</span>
                <span class="font-medium text-gray-900 ml-1">~{Math.ceil(formData.post_limit / 1000 * 5)} min</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending} data-testid="button-create-job">
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Plus className="w-4 h-4 mr-2" />
              Create Collection Job
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
