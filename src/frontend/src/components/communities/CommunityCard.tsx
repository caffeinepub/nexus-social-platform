import { Link } from "@tanstack/react-router";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useJoinCommunity, useLeaveCommunity } from "../../hooks/useQueries";
import type { CommunityView } from "../../backend";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, UserPlus, UserMinus } from "lucide-react";
import { toast } from "sonner";

interface CommunityCardProps {
  community: CommunityView;
}

export default function CommunityCard({ community }: CommunityCardProps) {
  const { identity } = useInternetIdentity();
  const { mutate: join, isPending: isJoining } = useJoinCommunity();
  const { mutate: leave, isPending: isLeaving } = useLeaveCommunity();

  const currentUserId = identity?.getPrincipal().toString() || "";
  const isMember = community.members.some((m) => m.toString() === currentUserId);

  const handleJoin = (e: React.MouseEvent) => {
    e.preventDefault();
    join(community.id, {
      onSuccess: () => toast.success(`Joined ${community.name}!`),
      onError: (error) => toast.error(`Failed to join: ${error.message}`),
    });
  };

  const handleLeave = (e: React.MouseEvent) => {
    e.preventDefault();
    leave(community.id, {
      onSuccess: () => toast.success(`Left ${community.name}`),
      onError: (error) => toast.error(`Failed to leave: ${error.message}`),
    });
  };

  return (
    <Link
      to="/communities/$communityId"
      params={{ communityId: community.id.toString() }}
    >
      <Card className="border-2 border-border/50 shadow-md hover:shadow-xl hover:border-primary/30 transition-all duration-300 h-full group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="font-display text-xl group-hover:text-primary transition-colors">
              {community.name}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {community.description}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>{community.members.length} members</span>
            </div>
            <Button
              onClick={isMember ? handleLeave : handleJoin}
              disabled={isJoining || isLeaving}
              variant={isMember ? "outline" : "default"}
              size="sm"
            >
              {isMember ? (
                <>
                  <UserMinus className="h-4 w-4 mr-1" />
                  Leave
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-1" />
                  Join
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
