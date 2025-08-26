import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

const jobFormSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  keywords: z.string().optional(),
  post_limit: z.coerce.number().min(1).max(10000).default(1000),
  comment_limit: z.coerce.number().min(0).max(1000).default(50),
  max_comment_depth: z.coerce.number().min(1).max(10).default(3),
  min_score: z.coerce.number().min(0).default(0),
  min_upvote_ratio: z.coerce.number().min(0).max(1).default(0),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  exclude_nsfw: z.boolean().default(true),
  anonymize_users: z.boolean().default(true),
});

type JobFormData = z.infer<typeof jobFormSchema>;

interface JobFormProps {
  onSuccess: () => void;
}

export default function JobForm({ onSuccess }: JobFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<JobFormData>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      subreddits: "",
      keywords: "",
      post_limit: 1000,
      comment_limit: 50,
      max_comment_depth: 3,
      min_score: 0,
      min_upvote_ratio: 0,
      exclude_nsfw: true,
      anonymize_users: true,
    },
  });

  const createJobMutation = useMutation({
    mutationFn: (data: JobFormData) => {
      const jobData = {
        subreddits: data.subreddits.split(',').map(s => s.trim()),
        keywords: data.keywords ? data.keywords.split(',').map(k => k.trim()) : [],
        post_limit: data.post_limit,
        comment_limit: data.comment_limit,
        max_comment_depth: data.max_comment_depth,
        min_score: data.min_score,
        min_upvote_ratio: data.min_upvote_ratio,
        date_from: data.date_from,
        date_to: data.date_to,
        exclude_nsfw: data.exclude_nsfw,
        anonymize_users: data.anonymize_users,
        sort_types: ["hot"],
        time_filters: ["week"],
      };
      return api.createCollectionJob(jobData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recent-jobs"] });
      queryClient.invalidateQueries({ queryKey: ["collection-jobs"] });
      toast({
        title: "Collection job created",
        description: "Your data collection job has been queued successfully.",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Failed to create job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: JobFormData) => {
    createJobMutation.mutate(data);
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep ? "bg-reddit-orange text-white" : "bg-gray-200 text-gray-600"
              }`}>
                {step}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 mx-4 ${
                  step < currentStep ? "bg-reddit-orange" : "bg-gray-200"
                }`}></div>
              )}
            </div>
          ))}
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Target Selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-reddit-dark mb-4">Step 1: Target Selection</h4>
              
              <FormField
                control={form.control}
                name="subreddits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subreddits *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter subreddit names (one per line or comma-separated)&#10;python&#10;MachineLearning&#10;javascript"
                        {...field}
                        rows={4}
                        data-testid="input-subreddits"
                      />
                    </FormControl>
                    <p className="text-sm text-reddit-gray">One subreddit per line or comma-separated</p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="keywords"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Keywords (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter keywords to filter posts&#10;machine learning,AI,neural networks"
                        {...field}
                        rows={3}
                        data-testid="input-keywords"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="date_from"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date From</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} data-testid="input-date-from" />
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
                      <FormLabel>Date To</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} data-testid="input-date-to" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          {/* Step 2: Collection Parameters */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-reddit-dark mb-4">Step 2: Collection Parameters</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="post_limit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Post Limit</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="10000" {...field} data-testid="input-post-limit" />
                      </FormControl>
                      <p className="text-xs text-reddit-gray">Max: 10,000 posts</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="comment_limit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Comment Limit</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="1000" {...field} data-testid="input-comment-limit" />
                      </FormControl>
                      <p className="text-xs text-reddit-gray">Per post, max: 1,000</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="max_comment_depth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Comment Depth</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="10" {...field} data-testid="input-comment-depth" />
                      </FormControl>
                      <p className="text-xs text-reddit-gray">Max depth: 10 levels</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="min_score"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Minimum Score</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" {...field} data-testid="input-min-score" />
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
                      <FormLabel>Min Upvote Ratio</FormLabel>
                      <FormControl>
                        <Input type="number" min="0" max="1" step="0.1" {...field} data-testid="input-upvote-ratio" />
                      </FormControl>
                      <p className="text-xs text-reddit-gray">0.0 to 1.0 (0% to 100%)</p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          {/* Step 3: Options */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-reddit-dark mb-4">Step 3: Options</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        <FormLabel>Exclude NSFW content</FormLabel>
                        <p className="text-sm text-reddit-gray">Filter out adult content</p>
                      </div>
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="anonymize_users"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-anonymize-users"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Anonymize usernames</FormLabel>
                        <p className="text-sm text-reddit-gray">Replace usernames with hashes</p>
                      </div>
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-6">
            <div>
              {currentStep > 1 && (
                <Button type="button" variant="outline" onClick={prevStep} data-testid="button-previous">
                  Previous
                </Button>
              )}
            </div>
            
            <div className="space-x-3">
              {currentStep < 3 ? (
                <Button type="button" onClick={nextStep} data-testid="button-next">
                  Next Step
                </Button>
              ) : (
                <Button
                  type="submit"
                  disabled={createJobMutation.isPending}
                  data-testid="button-create-job"
                >
                  {createJobMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-plus mr-2"></i>
                      Create Collection Job
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
