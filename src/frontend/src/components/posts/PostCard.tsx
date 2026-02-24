import { Link } from "@tanstack/react-router";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useUpvotePost,
  useDownvotePost,
  useGetProfile,
} from "../../hooks/useQueries";
import type { PostView } from "../../backend";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, MessageCircle, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import VerifiedBadge from "../profile/VerifiedBadge";
import { useState } from "react";

interface PostCardProps {
  post: PostView;
  showCommentButton?: boolean;
}

export default function PostCard({
  post,
  showCommentButton = true,
}: PostCardProps) {
  const { identity } = useInternetIdentity();
  const { mutate: upvote } = useUpvotePost();
  const { mutate: downvote } = useDownvotePost();
  const { data: authorProfile } = useGetProfile(post.author);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  const currentUserId = identity?.getPrincipal().toString() || "";
  const hasUpvoted = post.upvotes.some(
    (p) => p.toString() === currentUserId
  );
  const hasDownvoted = post.downvotes.some(
    (p) => p.toString() === currentUserId
  );

  const voteCount = post.upvotes.length - post.downvotes.length;

  const handleUpvote = () => {
    upvote(post.id);
  };

  const handleDownvote = () => {
    downvote(post.id);
  };

  const timestamp = new Date(Number(post.timestamp) / 1000000);
  const timeAgo = formatDistanceToNow(timestamp, { addSuffix: true });

  const initials = authorProfile?.username
    ? authorProfile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <Card className="group relative border-2 border-border/50 shadow-md hover:shadow-xl hover:border-primary/30 transition-all duration-300 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <CardContent className="pt-6">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUpvote}
              className={`h-8 w-8 p-0 ${
                hasUpvoted
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              <ArrowUp className="h-5 w-5" />
            </Button>
            <span
              className={`text-sm font-semibold ${
                voteCount > 0
                  ? "text-primary"
                  : voteCount < 0
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
            >
              {voteCount}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownvote}
              className={`h-8 w-8 p-0 ${
                hasDownvoted
                  ? "text-destructive bg-destructive/10"
                  : "text-muted-foreground hover:text-destructive"
              }`}
            >
              <ArrowDown className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3">
              <Link
                to="/profile/$userId"
                params={{ userId: post.author.toString() }}
                className="hover:opacity-80 transition-opacity"
              >
                <Avatar className="h-10 w-10 border-2 border-primary/20">
                  <AvatarImage src={authorProfile?.avatarUrl || ""} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <div>
                <Link
                  to="/profile/$userId"
                  params={{ userId: post.author.toString() }}
                  className="font-semibold hover:text-primary transition-colors flex items-center gap-1"
                >
                  {authorProfile?.username || "Anonymous"}
                  {authorProfile?.isVerified && <VerifiedBadge size="sm" />}
                </Link>
                <p className="text-xs text-muted-foreground">{timeAgo}</p>
              </div>
            </div>

            <Link
              to="/post/$postId"
              params={{ postId: post.id.toString() }}
              className="block space-y-3"
            >
              {post.content && (
                <p className="text-foreground whitespace-pre-wrap">
                  {post.content}
                </p>
              )}

              {post.media && post.media.length > 0 && (
                <div className="relative rounded-lg overflow-hidden border border-border">
                  {post.media.length > 1 && (
                    <>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentMediaIndex((prev) =>
                            prev > 0 ? prev - 1 : post.media.length - 1
                          );
                        }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors z-10"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentMediaIndex((prev) =>
                            prev < post.media.length - 1 ? prev + 1 : 0
                          );
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors z-10"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                        {post.media.map((_, index) => (
                          <div
                            key={index}
                            className={`h-1.5 rounded-full transition-all ${
                              index === currentMediaIndex
                                ? "w-6 bg-white"
                                : "w-1.5 bg-white/50"
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                  {post.media[currentMediaIndex].mediaType === "image" && (
                    <img
                      src={post.media[currentMediaIndex].url}
                      alt="Post media"
                      className="w-full max-h-96 object-cover hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  {post.media[currentMediaIndex].mediaType === "video" && (
                    <video
                      src={post.media[currentMediaIndex].url}
                      controls
                      className="w-full max-h-96 object-cover"
                    />
                  )}
                  {post.media[currentMediaIndex].mediaType === "pdf" && (
                    <div className="flex items-center gap-3 p-4 bg-muted">
                      <FileText className="h-8 w-8 text-primary" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">PDF Document</p>
                        <a
                          href={post.media[currentMediaIndex].url}
                          download
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-primary hover:underline"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Link>

            {showCommentButton && (
              <div className="flex items-center gap-4 pt-2">
                <Link to="/post/$postId" params={{ postId: post.id.toString() }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Comment
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
