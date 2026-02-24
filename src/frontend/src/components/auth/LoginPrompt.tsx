import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function LoginPrompt() {
  const { login, loginStatus } = useInternetIdentity();

  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div>
          <h1 className="font-display text-6xl font-bold text-primary mb-2">
            Nexus
          </h1>
          <p className="text-lg text-muted-foreground">
            Where communities connect
          </p>
        </div>

        <div className="bg-card border-2 border-border/50 rounded-2xl p-8 shadow-xl">
          <h2 className="font-display text-2xl font-semibold mb-2">
            Welcome Back
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Sign in to access your social feed, communities, and more.
          </p>

          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="w-full font-semibold"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Connecting...
              </>
            ) : (
              "Sign In"
            )}
          </Button>

          <p className="text-xs text-muted-foreground mt-4">
            Secure authentication via Internet Identity
          </p>
        </div>

        <div className="grid grid-cols-4 gap-4 text-center">
          {[
            { label: "Posts", icon: "📝" },
            { label: "Communities", icon: "🌐" },
            { label: "Engage", icon: "💬" },
            { label: "Connect", icon: "🤝" },
          ].map((feature) => (
            <div
              key={feature.label}
              className="bg-card/50 border border-border/30 rounded-lg p-3"
            >
              <div className="text-2xl mb-1">{feature.icon}</div>
              <div className="text-xs font-medium">{feature.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
