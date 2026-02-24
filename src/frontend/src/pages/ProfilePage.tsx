import { useParams, Link } from "@tanstack/react-router";
import { Principal } from "@icp-sdk/core/principal";
import {
  useGetProfile,
  useGetUserPosts,
  useFollowUser,
  useUnfollowUser,
  useGetCallerUserProfile,
  useGetFollowers,
  useGetFollowing,
} from "../hooks/useQueries";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import PostCard from "../components/posts/PostCard";
import EditProfileDialog from "../components/profile/EditProfileDialog";
import VerifiedBadge from "../components/profile/VerifiedBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { UserPlus, UserMinus, Edit, Users, Lock } from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";

export default function ProfilePage() {
  const { userId } = useParams({ from: "/layout/profile/$userId" });
  const { identity } = useInternetIdentity();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");

  // Parse userPrincipal safely
  let userPrincipal: Principal | null = null;
  let principalError: string | null = null;
  
  if (!userId || userId.trim() === "") {
    principalError = "Invalid profile URL";
  } else {
    try {
      userPrincipal = Principal.fromText(userId);
    } catch (e) {
      console.error("Invalid principal:", e);
      principalError = "Invalid user ID format";
    }
  }

  // Parse current user principal
  const currentUserId = identity?.getPrincipal().toString() || "";
  let currentUserPrincipal: Principal | null = null;
  try {
    if (currentUserId) {
      currentUserPrincipal = Principal.fromText(currentUserId);
    }
  } catch (e) {
    console.error("Invalid current user principal:", e);
  }

  // ALL HOOKS MUST BE CALLED UNCONDITIONALLY
  const { data: profile, isLoading: profileLoading, error: profileError } =
    useGetProfile(userPrincipal);
  const { data: posts = [], isLoading: postsLoading } =
    useGetUserPosts(userPrincipal);
  const { data: followers = [], isLoading: followersLoading } =
    useGetFollowers(userPrincipal);
  const { data: following = [], isLoading: followingLoading } =
    useGetFollowing(userPrincipal);
  const { data: currentUserProfile } = useGetCallerUserProfile();
  const { mutate: follow, isPending: isFollowingMutation } = useFollowUser();
  const { mutate: unfollow, isPending: isUnfollowingMutation } =
    useUnfollowUser();
  const { data: currentUserFollowing = [] } =
    useGetFollowing(currentUserPrincipal);

  const isOwnProfile = userId === currentUserId;

  // Calculate mutual followers
  const currentUserFollowingSet = useMemo(
    () => new Set(currentUserFollowing.map((p) => p.toString())),
    [currentUserFollowing]
  );

  // EARLY RETURNS AFTER ALL HOOKS
  if (principalError) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">{principalError}</p>
        <p className="text-sm text-muted-foreground mt-2">
          {principalError === "Invalid profile URL" 
            ? "Please log in to view profiles" 
            : userId}
        </p>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-muted-foreground mb-2">
          Profile not found
        </p>
        <p className="text-sm text-muted-foreground">
          {profileError 
            ? `Error: ${profileError instanceof Error ? profileError.message : 'Failed to load profile'}`
            : 'This user does not exist or has not set up their profile yet.'}
        </p>
      </div>
    );
  }

  const isFollowingUser = profile?.followers.some(
    (f) => f.toString() === currentUserId
  );

  const handleFollow = () => {
    if (!userPrincipal) return;
    follow(userPrincipal, {
      onSuccess: () => toast.success(`Following ${profile?.username}!`),
      onError: (error) => toast.error(`Failed to follow: ${error.message}`),
    });
  };

  const handleUnfollow = () => {
    if (!userPrincipal) return;
    unfollow(userPrincipal, {
      onSuccess: () => toast.success(`Unfollowed ${profile?.username}`),
      onError: (error) => toast.error(`Failed to unfollow: ${error.message}`),
    });
  };

  const sortedPosts = [...posts].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp)
  );

  const initials = profile?.username
    ? profile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <div className="space-y-6">
      <Card className="border-2 border-border/50 shadow-lg overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-primary via-secondary to-accent" />
        <CardContent className="relative pt-0 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-16 sm:-mt-12">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <Avatar className="h-24 w-24 sm:h-28 sm:w-28 border-4 border-card">
                <AvatarImage src={profile.avatarUrl || ""} />
                <AvatarFallback className="text-3xl bg-primary/10 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1 pb-2">
                <h1 className="font-display text-3xl font-bold flex items-center gap-2">
                  {profile.username}
                  {profile.isVerified && <VerifiedBadge size="lg" />}
                  {profile.isPrivate && (
                    <Lock className="h-6 w-6 text-muted-foreground" />
                  )}
                </h1>
                <p className="text-muted-foreground">{profile.bio}</p>
                <div className="flex gap-4 text-sm pt-2">
                  <button
                    onClick={() => setActiveTab("followers")}
                    className="hover:underline cursor-pointer"
                  >
                    <span className="font-semibold">
                      {profile.followers.length}
                    </span>{" "}
                    <span className="text-muted-foreground">followers</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("following")}
                    className="hover:underline cursor-pointer"
                  >
                    <span className="font-semibold">
                      {profile.following.length}
                    </span>{" "}
                    <span className="text-muted-foreground">following</span>
                  </button>
                  <div>
                    <span className="font-semibold">{posts.length}</span>{" "}
                    <span className="text-muted-foreground">posts</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 sm:mt-0">
              {isOwnProfile ? (
                <Button
                  onClick={() => setShowEditDialog(true)}
                  variant="outline"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              ) : (
                <Button
                  onClick={isFollowingUser ? handleUnfollow : handleFollow}
                  disabled={isFollowingMutation || isUnfollowingMutation}
                  variant={isFollowingUser ? "outline" : "default"}
                >
                  {isFollowingUser ? (
                    <>
                      <UserMinus className="h-4 w-4 mr-2" />
                      Unfollow
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Follow
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="followers">
            Followers ({profile.followers.length})
          </TabsTrigger>
          <TabsTrigger value="following">
            Following ({profile.following.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-4 mt-6">
          {postsLoading ? (
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="border-2 border-border/50 rounded-lg p-6 space-y-4"
                >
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
                {isOwnProfile ? "You haven't" : "This user hasn't"} posted
                anything yet.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="followers" className="space-y-4 mt-6">
          {followersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : followers.length > 0 ? (
            <Card className="border-2 border-border/50">
              <CardContent className="p-4 space-y-3">
                {followers.map((followerPrincipal) => {
                  const followerId = followerPrincipal.toString();
                  const isMutual = profile.following.some(
                    (f) => f.toString() === followerId
                  );

                  return (
                    <Link
                      key={followerId}
                      to="/profile/$userId"
                      params={{ userId: followerId }}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {followerId.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">
                            {followerId.slice(0, 8)}...
                          </p>
                          {isMutual && (
                            <Badge
                              variant="secondary"
                              className="mt-1 text-xs h-5"
                            >
                              <Users className="h-3 w-3 mr-1" />
                              Mutual
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <p className="text-muted-foreground">No followers yet.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="following" className="space-y-4 mt-6">
          {followingLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : following.length > 0 ? (
            <Card className="border-2 border-border/50">
              <CardContent className="p-4 space-y-3">
                {following.map((followingPrincipal) => {
                  const followingId = followingPrincipal.toString();
                  const isMutual = profile.followers.some(
                    (f) => f.toString() === followingId
                  );

                  return (
                    <Link
                      key={followingId}
                      to="/profile/$userId"
                      params={{ userId: followingId }}
                      className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-primary/20">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {followingId.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">
                            {followingId.slice(0, 8)}...
                          </p>
                          {isMutual ? (
                            <Badge
                              variant="secondary"
                              className="mt-1 text-xs h-5"
                            >
                              <Users className="h-3 w-3 mr-1" />
                              Mutual
                            </Badge>
                          ) : (
                            <p className="text-xs text-muted-foreground mt-1">
                              Doesn't follow back
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </CardContent>
            </Card>
          ) : (
            <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
              <p className="text-muted-foreground">
                {isOwnProfile ? "You're not" : "This user isn't"} following
                anyone yet.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {isOwnProfile && currentUserProfile && (
        <EditProfileDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          currentProfile={currentUserProfile}
        />
      )}
    </div>
  );
}
