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
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useCreateCollectionJob } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import type { CollectionJobForm } from "@/types/api";

const collectionJobSchema = z.object({
  subreddits: z.string().min(1, "At least one subreddit is required"),
  sort_types: z.array(z.enum(["hot", "new", "top", "rising", "controversial"])).min(1, "At least one sort type is required"),
  time_filters: z.array(z.enum(["hour", "day", "week", "month", "year", "all"])).min(1, "At least one time filter is required"),
  post_limit: z.coerce.number().min(1).max(10000).default(1000),
  comment_limit: z.coerce.number().min(0).max(1000).default(50),
  max_comment_depth: z.coerce.number().min(1).max(10).default(3),
  keywords: z.string().optional(),
  min_score: z.coerce.number().default(0),
  min_upvote_ratio: z.number().min(0).max(100).default(0),
  date_from: z.string().optional(),
  date_to: z.string().optional(),
  exclude_nsfw: z.boolean().default(true),
  anonymize_users: z.boolean().default(true),
});

type CollectionJobFormData = z.infer<typeof collectionJobSchema>;

export default function CollectionJobCreator() {
  const [step, setStep] = useState(1);
  const [upvoteRatio, setUpvoteRatio] = useState([0]);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createJobMutation = useCreateCollectionJob();

  const form = useForm<CollectionJobFormData>({
    resolver: zodResolver(collectionJobSchema),
    defaultValues: {
      subreddits: "",
      sort_types: ["hot"],
      time_filters: ["week"],
      post_limit: 1000,
      comment_limit: 50,
      max_comment_depth: 3,
      min_score: 0,
      min_upvote_ratio: 0,
      exclude_nsfw: true,
      anonymize_users: true,
    },
  });

  const onSubmit = async (data: CollectionJobFormData) => {
    try {
      // Convert form data to API format
      const apiData: CollectionJobForm = {
        subreddits: data.subreddits.split('\n').map(s => s.trim()).filter(Boolean),
        sort_types: data.sort_types,
        time_filters: data.time_filters,
        post_limit: data.post_limit,
        comment_limit: data.comment_limit,
        max_comment_depth: data.max_comment_depth,
        keywords: data.keywords?.split('\n').map(s => s.trim()).filter(Boolean),
        min_score: data.min_score,
        min_upvote_ratio: data.min_upvote_ratio / 100, // Convert percentage to decimal
        date_from: data.date_from,
        date_to: data.date_to,
        exclude_nsfw: data.exclude_nsfw,
        anonymize_users: data.anonymize_users,
      };
      
      await createJobMutation.mutateAsync(apiData);
      
      toast({
        title: "Collection Job Created",
        description: "Your data collection job has been started and is now running.",
      });
      
      setLocation("/jobs/monitor");
    } catch (error) {
      toast({
        title: "Failed to Create Job",
        description: "There was an error creating your collection job. Please try again.",
        variant: "destructive",
      });
    }
  };

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const getStepColor = (stepNumber: number) => {
    if (stepNumber < step) return "bg-green-500 text-white";
    if (stepNumber === step) return "bg-reddit text-white";
    return "bg-gray-200 text-gray-600";
  };

  return (
    <div className="flex-1">
      <Header title="Create Collection Job" subtitle="Set up background data collection with persistent storage" />
      
      <main className="p-6">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Create Collection Job</CardTitle>
            <p className="text-gray-500">Set up background data collection with persistent storage</p>
          </CardHeader>
          <CardContent>
            {/* Step Indicator */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center">
                {[1, 2, 3, 4].map((stepNumber) => (
                  <div key={stepNumber} className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${getStepColor(stepNumber)}`}>
                      {stepNumber}
                    </div>
                    <span className={`ml-2 text-sm font-medium ${stepNumber === step ? 'text-reddit' : 'text-gray-500'}`}>
                      {stepNumber === 1 && "Target Selection"}
                      {stepNumber === 2 && "Collection Parameters"}
                      {stepNumber === 3 && "Filtering"}
                      {stepNumber === 4 && "Options & Review"}
                    </span>
                    {stepNumber < 4 && <div className="w-16 h-1 bg-gray-200 mx-4" />}
                  </div>
                ))}
              </div>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} data-testid="collection-job-form">
                {/* Step 1: Target Selection */}
                {step === 1 && (
                  <div className="space-y-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-6 border-l-4 border-reddit pl-4">
                      Step 1: Target Selection
                    </h4>
                    
                    <FormField
                      control={form.control}
                      name="subreddits"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subreddits *</FormLabel>
                          <FormControl>
                            <Textarea 
                              rows={4}
                              placeholder="Enter subreddit names (one per line)&#10;python&#10;MachineLearning&#10;javascript&#10;webdev"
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
                      name="keywords"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Keywords (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              rows={3}
                              placeholder="Enter keywords to filter posts (one per line)&#10;machine learning&#10;artificial intelligence&#10;deep learning"
                              {...field}
                              data-testid="textarea-keywords"
                            />
                          </FormControl>
                          <p className="text-sm text-gray-500">One keyword per line</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="date_from"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date From</FormLabel>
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
                            <FormLabel>Date To</FormLabel>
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
                    </div>
                  </div>
                )}

                {/* Step 2: Collection Parameters */}
                {step === 2 && (
                  <div className="space-y-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-6 border-l-4 border-blue-500 pl-4">
                      Step 2: Collection Parameters
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="post_limit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Post Limit</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="1" 
                                max="10000" 
                                {...field}
                                data-testid="input-post-limit"
                              />
                            </FormControl>
                            <p className="text-sm text-gray-500">Max: 10,000 posts</p>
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
                              <Input 
                                type="number" 
                                min="0" 
                                max="1000" 
                                {...field}
                                data-testid="input-comment-limit"
                              />
                            </FormControl>
                            <p className="text-sm text-gray-500">Per post, max: 1,000</p>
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
                              <Input 
                                type="number" 
                                min="1" 
                                max="10" 
                                {...field}
                                data-testid="input-comment-depth"
                              />
                            </FormControl>
                            <p className="text-sm text-gray-500">Max depth: 10 levels</p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Filtering */}
                {step === 3 && (
                  <div className="space-y-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-6 border-l-4 border-green-500 pl-4">
                      Step 3: Filtering
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="min_score"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Min Score</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min="0" 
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
                        name="min_upvote_ratio"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Min Upvote Ratio</FormLabel>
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
                      
                      <div>
                        <FormLabel>Sort Types</FormLabel>
                        <div className="space-y-2 mt-2">
                          {["hot", "new", "top", "rising", "controversial"].map((sortType) => (
                            <FormField
                              key={sortType}
                              control={form.control}
                              name="sort_types"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(sortType as any)}
                                      onCheckedChange={(checked) => {
                                        const updatedSortTypes = checked
                                          ? [...(field.value || []), sortType]
                                          : field.value?.filter(s => s !== sortType) || [];
                                        field.onChange(updatedSortTypes);
                                      }}
                                      data-testid={`checkbox-sort-${sortType}`}
                                    />
                                  </FormControl>
                                  <div className="space-y-1 leading-none">
                                    <FormLabel className="capitalize">{sortType}</FormLabel>
                                  </div>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Options & Review */}
                {step === 4 && (
                  <div className="space-y-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-6 border-l-4 border-purple-500 pl-4">
                      Step 4: Options & Review
                    </h4>
                    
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
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Review Summary */}
                    <div className="bg-gray-50 rounded-lg p-4 mt-6">
                      <h5 className="text-sm font-medium text-gray-900 mb-3">Job Summary</h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Subreddits:</span>
                          <span className="font-medium text-gray-900 ml-1">
                            {form.getValues("subreddits").split('\n').filter(Boolean).length}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Post Limit:</span>
                          <span className="font-medium text-gray-900 ml-1">
                            {form.getValues("post_limit").toLocaleString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Comment Limit:</span>
                          <span className="font-medium text-gray-900 ml-1">
                            {form.getValues("comment_limit")} per post
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-500">Sort Types:</span>
                          <span className="font-medium text-gray-900 ml-1">
                            {form.getValues("sort_types").length}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between mt-8">
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={prevStep}
                    disabled={step === 1}
                    data-testid="button-prev-step"
                  >
                    Previous Step
                  </Button>
                  
                  <div className="space-x-3">
                    {step < 4 ? (
                      <Button 
                        type="button"
                        onClick={nextStep}
                        className="bg-reddit hover:bg-reddit-dark"
                        data-testid="button-next-step"
                      >
                        Next Step
                      </Button>
                    ) : (
                      <Button 
                        type="submit" 
                        disabled={createJobMutation.isPending}
                        className="bg-reddit hover:bg-reddit-dark"
                        data-testid="button-create-job"
                      >
                        {createJobMutation.isPending ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                            Creating Job...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <i className="fas fa-plus mr-2" />
                            Create Collection Job
                          </div>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
