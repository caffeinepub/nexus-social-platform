import { useGetAllCommunities } from "../../hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function RightSidebar() {
  const { data: communities = [] } = useGetAllCommunities();

  const suggestedCommunities = communities.slice(0, 5);

  return (
    <div className="sticky top-20 space-y-4">
      <Card className="border-2 border-border/50 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-secondary" />
            Suggested Communities
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {suggestedCommunities.length > 0 ? (
            suggestedCommunities.map((community) => (
              <Link
                key={community.id.toString()}
                to="/communities/$communityId"
                params={{ communityId: community.id.toString() }}
                className="block hover:bg-muted/50 p-2 rounded-md transition-colors"
              >
                <div className="font-medium text-sm">{community.name}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                  <Users className="h-3 w-3" />
                  {community.members.length} members
                </div>
              </Link>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">
              No communities yet. Create one!
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="border-2 border-border/50 shadow-sm bg-gradient-to-br from-primary/5 to-secondary/5">
        <CardContent className="pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            © 2026. Built with ❤️ using{" "}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
