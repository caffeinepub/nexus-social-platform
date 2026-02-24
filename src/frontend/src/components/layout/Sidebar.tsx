import { Link } from "@tanstack/react-router";
import { Home, Compass, Users, User, Film, MessageCircle, UsersRound } from "lucide-react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export default function Sidebar() {
  const { identity } = useInternetIdentity();
  const userId = identity?.getPrincipal().toString() || "";
  
  // Debug: Log userId to help troubleshoot
  console.log("Sidebar userId:", userId, "identity present:", !!identity);

  return (
    <div className="sticky top-20 space-y-2">
      <Link
        to="/"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <Home className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Home</span>
      </Link>

      <Link
        to="/explore"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <Compass className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Explore</span>
      </Link>

      <Link
        to="/communities"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <Users className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Communities</span>
      </Link>

      <Link
        to="/reels"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <Film className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Reels</span>
      </Link>

      <Link
        to="/messages"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <MessageCircle className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Messages</span>
      </Link>

      <Link
        to="/groups"
        className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
        activeProps={{
          className:
            "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
        }}
      >
        <UsersRound className="h-5 w-5 group-hover:scale-110 transition-transform" />
        <span className="text-sm">Groups</span>
      </Link>

      {userId && (
        <Link
          to="/profile/$userId"
          params={{ userId }}
          className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-accent transition-colors group"
          activeProps={{
            className:
              "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
          }}
        >
          <User className="h-5 w-5 group-hover:scale-110 transition-transform" />
          <span className="text-sm">Profile</span>
        </Link>
      )}
    </div>
  );
}
