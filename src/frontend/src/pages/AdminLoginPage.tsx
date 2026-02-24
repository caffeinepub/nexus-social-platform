import { useState } from "react";
import { useAuthenticateAdmin } from "../hooks/useQueries";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader2, Lock, User } from "lucide-react";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const authenticateAdmin = useAuthenticateAdmin();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error("Please enter both username and password");
      return;
    }

    try {
      const result = await authenticateAdmin.mutateAsync({ username, password });

      if (result) {
        toast.success("Admin login successful!", {
          description: "You now have admin privileges",
        });
        navigate({ to: "/" });
      } else {
        toast.error("Invalid credentials", {
          description: "Please check your username and password",
        });
      }
    } catch (error) {
      toast.error("Login failed", {
        description: error instanceof Error ? error.message : "An error occurred",
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <Card className="border-2 border-primary/20 shadow-xl bg-card/50 backdrop-blur-sm">
          <CardHeader className="space-y-3 text-center">
            <div className="flex justify-center">
              <div className="p-4 rounded-full bg-gradient-to-br from-primary/20 to-accent/20">
                <ShieldCheck className="h-12 w-12 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl font-display font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Admin Access
            </CardTitle>
            <CardDescription className="text-base">
              Enter your admin credentials to access administrative features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-semibold">
                  Username
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter admin username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={authenticateAdmin.isPending}
                    className="pl-10 h-11 border-primary/30 focus:border-primary transition-colors"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-semibold">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={authenticateAdmin.isPending}
                    className="pl-10 h-11 border-primary/30 focus:border-primary transition-colors"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {authenticateAdmin.isError && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                  <p className="font-medium">Authentication failed</p>
                  <p className="text-xs mt-1 text-destructive/80">
                    Please verify your credentials and try again
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={authenticateAdmin.isPending}
                className="w-full h-11 text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity"
              >
                {authenticateAdmin.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Login as Admin
                  </>
                )}
              </Button>

              <div className="pt-4 text-center">
                <p className="text-xs text-muted-foreground">
                  This area is restricted to authorized administrators only
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <Button
            variant="ghost"
            onClick={() => navigate({ to: "/" })}
            className="text-muted-foreground hover:text-foreground"
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
