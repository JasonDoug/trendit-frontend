import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAnalyzeSentiment, useAnalyzeBatchSentiment } from "@/hooks/useApiQuery";
import { Header } from "@/components/layout/Header";
import type { SentimentResult } from "@/types/api";

const singleSentimentSchema = z.object({
  text: z.string().min(1, "Text is required").max(5000, "Text must be less than 5000 characters"),
});

const batchSentimentSchema = z.object({
  texts: z.string().min(1, "At least one text is required"),
});

type SingleSentimentForm = z.infer<typeof singleSentimentSchema>;
type BatchSentimentForm = z.infer<typeof batchSentimentSchema>;

export default function SentimentAnalyzer() {
  const [singleResult, setSingleResult] = useState<SentimentResult | null>(null);
  const [batchResults, setBatchResults] = useState<Array<{ text: string; result: SentimentResult }> | null>(null);
  
  const analyzeSentimentMutation = useAnalyzeSentiment();
  const analyzeBatchSentimentMutation = useAnalyzeBatchSentiment();

  const singleForm = useForm<SingleSentimentForm>({
    resolver: zodResolver(singleSentimentSchema),
    defaultValues: { text: "" },
  });

  const batchForm = useForm<BatchSentimentForm>({
    resolver: zodResolver(batchSentimentSchema),
    defaultValues: { texts: "" },
  });

  const onSingleSubmit = async (data: SingleSentimentForm) => {
    try {
      const result = await analyzeSentimentMutation.mutateAsync(data.text);
      setSingleResult(result);
    } catch (error) {
      console.error("Sentiment analysis failed:", error);
    }
  };

  const onBatchSubmit = async (data: BatchSentimentForm) => {
    try {
      const texts = data.texts.split('\n').map(t => t.trim()).filter(Boolean);
      const results = await analyzeBatchSentimentMutation.mutateAsync(texts);
      
      const combined = texts.map((text, index) => ({
        text,
        result: results[index],
      }));
      
      setBatchResults(combined);
    } catch (error) {
      console.error("Batch sentiment analysis failed:", error);
    }
  };

  const testExamples = [
    {
      type: "positive",
      text: "I absolutely love this new feature! It's so intuitive and well-designed.",
      color: "bg-green-100 text-green-800",
      icon: "fas fa-smile",
    },
    {
      type: "neutral",
      text: "The update was released yesterday. It includes some new features.",
      color: "bg-yellow-100 text-yellow-800", 
      icon: "fas fa-meh",
    },
    {
      type: "negative",
      text: "This is frustrating. The app keeps crashing and I lost my work.",
      color: "bg-red-100 text-red-800",
      icon: "fas fa-frown",
    },
  ];

  const handleTestExample = (text: string) => {
    singleForm.setValue("text", text);
  };

  const getSentimentColor = (score: number) => {
    if (score > 0.1) return "bg-green-100 text-green-800";
    if (score < -0.1) return "bg-red-100 text-red-800";
    return "bg-yellow-100 text-yellow-800";
  };

  const getSentimentIcon = (score: number) => {
    if (score > 0.1) return "fas fa-smile text-green-600";
    if (score < -0.1) return "fas fa-frown text-red-600";
    return "fas fa-meh text-yellow-600";
  };

  const getScorePosition = (score: number) => {
    // Convert score from -1 to 1 range to 0 to 100 percentage
    return Math.max(0, Math.min(100, (score + 1) * 50));
  };

  return (
    <div className="flex-1">
      <Header title="Sentiment Analysis" subtitle="Analyze the sentiment of individual text or posts using AI-powered natural language processing" />
      
      <main className="p-6" data-testid="sentiment-main">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Single Text Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Text Sentiment Analysis</CardTitle>
              <p className="text-gray-500">Analyze the sentiment of individual text or posts</p>
            </CardHeader>
            <CardContent>
              <Form {...singleForm}>
                <form onSubmit={singleForm.handleSubmit(onSingleSubmit)} className="space-y-6" data-testid="single-sentiment-form">
                  <FormField
                    control={singleForm.control}
                    name="text"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Text to Analyze</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={6}
                            placeholder="Enter the text you want to analyze for sentiment..."
                            className="resize-none"
                            {...field}
                            data-testid="textarea-sentiment-text"
                          />
                        </FormControl>
                        <p className="text-sm text-gray-500">Maximum 5,000 characters</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end space-x-3">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => {
                        singleForm.reset();
                        setSingleResult(null);
                      }}
                      data-testid="button-clear-single"
                    >
                      Clear
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={analyzeSentimentMutation.isPending}
                      className="bg-reddit hover:bg-reddit-dark"
                      data-testid="button-analyze-single"
                    >
                      {analyzeSentimentMutation.isPending ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          Analyzing...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <i className="fas fa-brain mr-2" />
                          Analyze Sentiment
                        </div>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
              
              {/* Single Sentiment Results */}
              {singleResult && (
                <div className="mt-8 p-6 bg-gray-50 rounded-lg" data-testid="single-sentiment-results">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Analysis Results</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <i className={`text-2xl ${getSentimentIcon(singleResult.score)}`} />
                      </div>
                      <p className="text-sm text-gray-500">Sentiment</p>
                      <p className="text-lg font-bold text-gray-900" data-testid="sentiment-label">
                        {singleResult.label}
                      </p>
                    </div>
                    
                    <div className="text-center">
                      <div className="w-16 h-16 bg-reddit bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-2">
                        <span className="text-2xl font-bold text-reddit" data-testid="sentiment-score">
                          {singleResult.score >= 0 ? '+' : ''}{singleResult.score.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">Score</p>
                      <p className="text-lg font-bold text-gray-900">Range: -1 to +1</p>
                    </div>
                    
                    <div className="text-center">
                      <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                        <i className="fas fa-chart-bar text-2xl text-blue-600" />
                      </div>
                      <p className="text-sm text-gray-500">Confidence</p>
                      <p className="text-lg font-bold text-gray-900" data-testid="sentiment-confidence">
                        {Math.round(singleResult.confidence * 100)}%
                      </p>
                    </div>
                  </div>
                  
                  {/* Sentiment Scale */}
                  <div className="mt-6">
                    <p className="text-sm font-medium text-gray-900 mb-2">Sentiment Scale</p>
                    <div className="relative">
                      <div className="w-full h-4 bg-gradient-to-r from-red-500 via-gray-400 to-green-500 rounded-full" />
                      <div 
                        className="absolute top-0 h-4 w-1 bg-white border-2 border-gray-800 rounded-full"
                        style={{ left: `${getScorePosition(singleResult.score)}%`, transform: 'translateX(-50%)' }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Very Negative</span>
                      <span>Neutral</span>
                      <span>Very Positive</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Batch Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Batch Sentiment Analysis</CardTitle>
              <p className="text-gray-500">Analyze sentiment for multiple texts or entire datasets</p>
            </CardHeader>
            <CardContent>
              <Form {...batchForm}>
                <form onSubmit={batchForm.handleSubmit(onBatchSubmit)} className="space-y-6" data-testid="batch-sentiment-form">
                  <FormField
                    control={batchForm.control}
                    name="texts"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Multiple Texts</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={8}
                            placeholder="Enter multiple texts, one per line:&#10;&#10;This product is amazing!&#10;I hate when this happens.&#10;The weather is okay today."
                            className="resize-none"
                            {...field}
                            data-testid="textarea-batch-texts"
                          />
                        </FormControl>
                        <p className="text-sm text-gray-500">Enter one text per line for batch analysis</p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    disabled={analyzeBatchSentimentMutation.isPending}
                    className="w-full bg-reddit hover:bg-reddit-dark"
                    data-testid="button-analyze-batch"
                  >
                    {analyzeBatchSentimentMutation.isPending ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Analyzing Batch...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <i className="fas fa-brain mr-2" />
                        Analyze Batch
                      </div>
                    )}
                  </Button>
                </form>
              </Form>

              {/* Batch Results */}
              {batchResults && (
                <div className="mt-6" data-testid="batch-sentiment-results">
                  <h5 className="text-sm font-medium text-gray-900 mb-3">Batch Results</h5>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {batchResults.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`batch-result-${index}`}>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900 truncate">{item.text}</p>
                        </div>
                        <div className="ml-4 flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-900">
                            {item.result.score >= 0 ? '+' : ''}{item.result.score.toFixed(2)}
                          </span>
                          <Badge className={getSentimentColor(item.result.score)}>
                            {item.result.label}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Test Examples */}
          <Card>
            <CardHeader>
              <CardTitle>Test with Sample Data</CardTitle>
              <p className="text-gray-500">Try the sentiment analysis with some predefined examples</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {testExamples.map((example) => (
                  <button
                    key={example.type}
                    onClick={() => handleTestExample(example.text)}
                    className="p-4 text-left border-2 border-dashed border-gray-300 rounded-lg hover:border-reddit hover:bg-reddit hover:bg-opacity-5 transition-colors"
                    data-testid={`test-example-${example.type}`}
                  >
                    <div className="flex items-center mb-2">
                      <div className={`w-3 h-3 rounded-full mr-2 ${example.color.split(' ')[0]}`} />
                      <span className="text-sm font-medium text-gray-900">
                        {example.type.charAt(0).toUpperCase() + example.type.slice(1)} Example
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">"{example.text}"</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
