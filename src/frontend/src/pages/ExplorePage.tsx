import { useGetAllPosts } from "../hooks/useQueries";
import PostCard from "../components/posts/PostCard";
import AdminPanel from "../components/admin/AdminPanel";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";

export default function ExplorePage() {
  const { data: posts = [], isLoading } = useGetAllPosts();
  const [sortBy, setSortBy] = useState<"new" | "top">("new");

  const sortedPosts =
    sortBy === "new"
      ? [...posts].sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
      : [...posts].sort(
          (a, b) =>
            b.upvotes.length -
            b.downvotes.length -
            (a.upvotes.length - a.downvotes.length)
        );

  return (
    <div className="space-y-6">
      <AdminPanel />
      
      <div>
        <h1 className="font-display text-3xl font-bold mb-2">Explore</h1>
        <p className="text-muted-foreground">
          Discover posts from across all communities
        </p>
      </div>

      <Tabs value={sortBy} onValueChange={(v) => setSortBy(v as "new" | "top")}>
        <TabsList>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="top">Top</TabsTrigger>
        </TabsList>

        <TabsContent value={sortBy} className="mt-6 space-y-4">
          {isLoading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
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
            sortedPosts.map((post) => (
              <PostCard key={post.id.toString()} post={post} />
            ))
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <p className="text-muted-foreground">No posts to explore yet.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
