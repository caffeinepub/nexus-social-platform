import { useState } from "react";
import { Principal } from "@icp-sdk/core/principal";
import {
  useIsCallerAdmin,
  useGrantVerification,
  useRevokeVerification,
  useGetProfile,
} from "../../hooks/useQueries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

export default function AdminPanel() {
  const [userId, setUserId] = useState("");
  const { data: isAdmin, isLoading } = useIsCallerAdmin();
  const { mutate: grantVerification, isPending: isGranting } =
    useGrantVerification();
  const { mutate: revokeVerification, isPending: isRevoking } =
    useRevokeVerification();

  let userPrincipal: Principal | null = null;
  try {
    if (userId) {
      userPrincipal = Principal.fromText(userId);
    }
  } catch (e) {
    // Invalid principal
  }

  const { data: targetProfile } = useGetProfile(userPrincipal);

  if (isLoading) {
    return null;
  }

  if (!isAdmin) {
    return null;
  }

  const handleGrant = () => {
    if (!userPrincipal) {
      toast.error("Invalid user ID");
      return;
    }

    grantVerification(userPrincipal, {
      onSuccess: () => {
        toast.success("User verified successfully!");
        setUserId("");
      },
      onError: (error) => {
        toast.error(`Failed to verify user: ${error.message}`);
      },
    });
  };

  const handleRevoke = () => {
    if (!userPrincipal) {
      toast.error("Invalid user ID");
      return;
    }

    revokeVerification(userPrincipal, {
      onSuccess: () => {
        toast.success("Verification revoked successfully!");
        setUserId("");
      },
      onError: (error) => {
        toast.error(`Failed to revoke verification: ${error.message}`);
      },
    });
  };

  return (
    <Card className="border-2 border-amber-500/50 bg-amber-50/10 dark:bg-amber-950/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
          <Shield className="h-5 w-5" />
          Admin Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="user-id">User Principal ID</Label>
          <Input
            id="user-id"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="Enter user principal ID"
            className="font-mono text-sm"
          />
          {targetProfile && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">User:</span>
              <span className="font-semibold">{targetProfile.username}</span>
              {targetProfile.isVerified && (
                <Badge variant="secondary" className="text-xs">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleGrant}
            disabled={!userPrincipal || isGranting || targetProfile?.isVerified}
            variant="default"
            size="sm"
            className="flex-1"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            {isGranting ? "Verifying..." : "Verify User"}
          </Button>
          <Button
            onClick={handleRevoke}
            disabled={!userPrincipal || isRevoking || !targetProfile?.isVerified}
            variant="destructive"
            size="sm"
            className="flex-1"
          >
            <XCircle className="h-4 w-4 mr-2" />
            {isRevoking ? "Revoking..." : "Revoke"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          As an admin, you can verify or unverify users. Verified users will
          have a red star badge next to their name.
        </p>
      </CardContent>
    </Card>
  );
}
