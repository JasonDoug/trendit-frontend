import { SearchResponse } from "@/lib/types";

interface SearchResultsProps {
  results: SearchResponse;
  isLoading: boolean;
}

export default function SearchResults({ results, isLoading }: SearchResultsProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-4">
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-1/2 mb-3"></div>
            <div className="h-3 bg-gray-300 rounded w-full mb-2"></div>
            <div className="h-3 bg-gray-300 rounded w-2/3"></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h4 class="text-lg font-semibold text-reddit-dark">Search Results</h4>
          <p className="text-reddit-gray mt-1" data-testid="results-count">
            Found {results.count} posts in {results.execution_time_ms}ms
          </p>
        </div>
        <button className="text-reddit-orange hover:text-reddit-orange/80 text-sm font-medium" data-testid="export-results">
          Export Results
        </button>
      </div>
      
      <div className="p-6 space-y-4">
        {results.results.length === 0 ? (
          <div className="text-center py-8 text-reddit-gray">
            <i className="fas fa-search text-3xl mb-2"></i>
            <p>No posts found matching your criteria</p>
          </div>
        ) : (
          results.results.map((post) => (
            <div key={post.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors" data-testid={`post-result-${post.reddit_id}`}>
              <div className="flex justify-between items-start mb-2">
                <h5 className="font-medium text-reddit-dark hover:text-reddit-orange cursor-pointer">
                  {post.title}
                </h5>
                <span className="text-sm text-reddit-gray">↑ {post.score}</span>
              </div>
              <div className="text-sm text-reddit-gray mb-2">
                <span>r/{post.subreddit}</span> • 
                <span> u/{post.author}</span> • 
                <span> {new Date(post.created_utc).toLocaleTimeString()}</span>
              </div>
              {post.selftext && (
                <p className="text-sm text-reddit-dark mb-3 line-clamp-2">{post.selftext}</p>
              )}
              <div className="flex items-center space-x-4 text-sm text-reddit-gray">
                <span>💬 {post.num_comments} comments</span>
                <span>🔄 {Math.round(post.upvote_ratio * 100)}% upvoted</span>
                <a 
                  href={`https://reddit.com${post.permalink}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-reddit-orange hover:underline"
                  data-testid={`view-reddit-${post.reddit_id}`}
                >
                  View on Reddit
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
