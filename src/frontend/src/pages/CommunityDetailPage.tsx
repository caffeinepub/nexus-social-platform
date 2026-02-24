import { useParams } from "@tanstack/react-router";
import {
  useGetCommunity,
  useGetCommunityPosts,
  useJoinCommunity,
  useLeaveCommunity,
} from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import PostCard from "../components/posts/PostCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, UserPlus, UserMinus } from "lucide-react";
import { toast } from "sonner";

export default function CommunityDetailPage() {
  const { communityId } = useParams({ from: "/layout/communities/$communityId" });
  const { identity } = useInternetIdentity();
  const communityIdBigInt = communityId ? BigInt(communityId) : null;

  const { data: community, isLoading: communityLoading } =
    useGetCommunity(communityIdBigInt);
  const { data: posts = [], isLoading: postsLoading } =
    useGetCommunityPosts(communityIdBigInt);
  const { mutate: join, isPending: isJoining } = useJoinCommunity();
  const { mutate: leave, isPending: isLeaving } = useLeaveCommunity();

  const currentUserId = identity?.getPrincipal().toString() || "";
  const isMember = community?.members.some(
    (m) => m.toString() === currentUserId
  );

  const handleJoin = () => {
    if (!communityIdBigInt) return;
    join(communityIdBigInt, {
      onSuccess: () => toast.success(`Joined ${community?.name}!`),
      onError: (error) => toast.error(`Failed to join: ${error.message}`),
    });
  };

  const handleLeave = () => {
    if (!communityIdBigInt) return;
    leave(communityIdBigInt, {
      onSuccess: () => toast.success(`Left ${community?.name}`),
      onError: (error) => toast.error(`Failed to leave: ${error.message}`),
    });
  };

  const sortedPosts = [...posts].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp)
  );

  if (communityLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!community) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Community not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-2 border-border/50 shadow-lg bg-gradient-to-br from-card to-primary/5">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="font-display text-3xl">
                {community.name}
              </CardTitle>
              <p className="text-muted-foreground">{community.description}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>{community.members.length} members</span>
              </div>
            </div>
            <Button
              onClick={isMember ? handleLeave : handleJoin}
              disabled={isJoining || isLeaving}
              variant={isMember ? "outline" : "default"}
            >
              {isMember ? (
                <>
                  <UserMinus className="h-4 w-4 mr-2" />
                  Leave
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Join
                </>
              )}
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div>
        <h2 className="font-display text-2xl font-bold mb-4">Posts</h2>
        <div className="space-y-4">
          {postsLoading ? (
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
            sortedPosts.map((post) => (
              <PostCard key={post.id.toString()} post={post} />
            ))
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <p className="text-muted-foreground">
                No posts in this community yet.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
