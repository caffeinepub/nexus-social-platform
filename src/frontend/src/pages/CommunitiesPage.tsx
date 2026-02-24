import { useState } from "react";
import { useGetAllCommunities } from "../hooks/useQueries";
import CommunityCard from "../components/communities/CommunityCard";
import CreateCommunityDialog from "../components/communities/CreateCommunityDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";

export default function CommunitiesPage() {
  const { data: communities = [], isLoading } = useGetAllCommunities();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Communities</h1>
          <p className="text-muted-foreground">
            Join communities and connect with like-minded people
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="border-2 border-border/50 rounded-lg p-6 space-y-3"
              >
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-16 w-full" />
                <div className="flex justify-between">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-9 w-20" />
                </div>
              </div>
            ))}
          </>
        ) : communities.length > 0 ? (
          communities.map((community) => (
            <CommunityCard key={community.id.toString()} community={community} />
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed border-border">
            <p className="text-muted-foreground mb-4">
              No communities yet. Create the first one!
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Community
            </Button>
          </div>
        )}
      </div>

      <CreateCommunityDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  );
}
