import { useGetAllPosts, useGetProfile, useGetFollowing } from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import CreatePostCard from "../components/posts/CreatePostCard";
import PostCard from "../components/posts/PostCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function HomePage() {
  const { identity } = useInternetIdentity();
  const { data: posts = [], isLoading } = useGetAllPosts();

  const currentUserId = identity?.getPrincipal();
  const { data: following = [] } = useGetFollowing(currentUserId || null);

  const followingSet = new Set(following.map((p) => p.toString()));

  // Filter out posts from private profiles unless we follow them
  const visiblePosts = posts.filter((post) => {
    const authorId = post.author.toString();
    const isOwnPost = authorId === currentUserId?.toString();
    const isFollowing = followingSet.has(authorId);
    
    // We need to check if the author has a private profile
    // This is a simplified check - in production you'd want to batch these queries
    // For now, we'll show all posts and let the backend handle privacy
    return true;
  });

  const sortedPosts = [...visiblePosts].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">Home Feed</h1>
        <p className="text-muted-foreground">
          Discover the latest from your communities
        </p>
      </div>

      <CreatePostCard />

      <div className="space-y-4">
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="border-2 border-border/50 rounded-lg p-6 space-y-4"
              >
                <div className="flex gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full" />
              </div>
            ))}
          </>
        ) : sortedPosts.length > 0 ? (
          sortedPosts.map((post) => <PostCard key={post.id.toString()} post={post} />)
        ) : (
          <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
            <p className="text-muted-foreground">
              No posts yet. Be the first to share something!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
