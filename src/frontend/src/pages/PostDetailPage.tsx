import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useGetAllPosts, useGetPostComments, useAddComment } from "../hooks/useQueries";
import PostCard from "../components/posts/PostCard";
import CommentList from "../components/comments/CommentList";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function PostDetailPage() {
  const { postId } = useParams({ from: "/layout/post/$postId" });
  const postIdBigInt = postId ? BigInt(postId) : null;

  const { data: allPosts = [], isLoading: postsLoading } = useGetAllPosts();
  const post = allPosts.find((p) => p.id.toString() === postId);

  const { data: comments = [], isLoading: commentsLoading } =
    useGetPostComments(postIdBigInt);
  const { mutate: addComment, isPending: isAddingComment } = useAddComment();

  const [commentContent, setCommentContent] = useState("");

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!commentContent.trim() || !postIdBigInt) {
      toast.error("Please enter a comment");
      return;
    }

    addComment(
      {
        postId: postIdBigInt,
        content: commentContent.trim(),
      },
      {
        onSuccess: () => {
          toast.success("Comment added!");
          setCommentContent("");
        },
        onError: (error) => {
          toast.error(`Failed to add comment: ${error.message}`);
        },
      }
    );
  };

  if (postsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Post not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PostCard post={post} showCommentButton={false} />

      <Card className="border-2 border-border/50 shadow-md">
        <CardContent className="pt-6">
          <h2 className="font-display text-xl font-semibold mb-4">
            Add a Comment
          </h2>
          <form onSubmit={handleAddComment} className="space-y-3">
            <Textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="Share your thoughts..."
              rows={3}
              maxLength={500}
              className="resize-none"
            />
            <Button type="submit" disabled={isAddingComment}>
              {isAddingComment ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post Comment"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="font-display text-xl font-semibold mb-4">
          Comments ({comments.length})
        </h2>
        {commentsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="border border-border/50 rounded-lg p-4 space-y-2"
              >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
        ) : comments.length > 0 ? (
          <CommentList comments={comments} postId={postIdBigInt} />
        ) : (
          <div className="text-center py-8 bg-muted/30 rounded-lg border-2 border-dashed border-border">
            <p className="text-muted-foreground">
              No comments yet. Be the first!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
