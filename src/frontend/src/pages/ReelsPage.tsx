import { useState, useRef, useEffect } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllReels,
  useCreateReel,
  useLikeReel,
  useUnlikeReel,
  useGetProfile,
} from "../hooks/useQueries";
import { ExternalBlob } from "../backend";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Film, Heart, Play, Pause, Upload, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import VerifiedBadge from "../components/profile/VerifiedBadge";

export default function ReelsPage() {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const { data: reels = [], isLoading } = useGetAllReels();

  const sortedReels = [...reels].sort(
    (a, b) => Number(b.timestamp) - Number(a.timestamp)
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (reels.length === 0) {
    return (
      <div>
        <Card className="border-2 border-border/50 shadow-lg">
          <CardContent className="py-16 text-center space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-6">
                <Film className="h-16 w-16 text-primary" />
              </div>
            </div>
            <h2 className="font-display text-3xl font-bold">No Reels Yet</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Be the first to share a short video and start the reel revolution!
            </p>
            <UploadReelDialog
              open={uploadDialogOpen}
              onOpenChange={setUploadDialogOpen}
              trigger={
                <Button size="lg" className="mt-4">
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Reel
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Reels</h1>
          <p className="text-muted-foreground">
            Short videos from the community
          </p>
        </div>
        <UploadReelDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          trigger={
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sortedReels.map((reel) => (
          <ReelCard key={reel.id.toString()} reel={reel} />
        ))}
      </div>
    </div>
  );
}

function ReelCard({ reel }: { reel: any }) {
  const { identity } = useInternetIdentity();
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { data: authorProfile } = useGetProfile(reel.author);
  const { mutate: likeReel } = useLikeReel();
  const { mutate: unlikeReel } = useUnlikeReel();

  const currentUserId = identity?.getPrincipal().toString() || "";
  const hasLiked = reel.likes.some((p: any) => p.toString() === currentUserId);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleLike = () => {
    if (hasLiked) {
      unlikeReel(reel.id);
    } else {
      likeReel(reel.id);
    }
  };

  const timestamp = new Date(Number(reel.timestamp) / 1000000);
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
    <Card className="border-2 border-border/50 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <div className="relative aspect-[9/16] bg-black">
        <video
          ref={videoRef}
          src={reel.videoUrl}
          className="w-full h-full object-cover"
          loop
          playsInline
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Play/Pause Overlay */}
        <button
          onClick={handlePlayPause}
          className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          {isPlaying ? (
            <Pause className="h-16 w-16 text-white drop-shadow-lg" />
          ) : (
            <Play className="h-16 w-16 text-white drop-shadow-lg" />
          )}
        </button>

        {/* Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 space-y-2">
          <Link
            to="/profile/$userId"
            params={{ userId: reel.author.toString() }}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <Avatar className="h-8 w-8 border-2 border-white">
              <AvatarImage src={authorProfile?.avatarUrl || ""} />
              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-1">
              <p className="text-white text-sm font-semibold">
                {authorProfile?.username || "Anonymous"}
              </p>
              {authorProfile?.isVerified && <VerifiedBadge size="sm" />}
            </div>
          </Link>
          <h3 className="text-white font-semibold text-sm">{reel.title}</h3>
          {reel.description && (
            <p className="text-white/90 text-xs line-clamp-2">
              {reel.description}
            </p>
          )}
          <p className="text-white/70 text-xs">{timeAgo}</p>
        </div>

        {/* Like Button */}
        <button
          onClick={handleLike}
          className="absolute top-4 right-4 flex flex-col items-center gap-1"
        >
          <div
            className={`rounded-full p-2 backdrop-blur-sm ${
              hasLiked
                ? "bg-red-500 text-white"
                : "bg-white/20 text-white hover:bg-white/30"
            } transition-all`}
          >
            <Heart
              className={`h-6 w-6 ${hasLiked ? "fill-current" : ""}`}
            />
          </div>
          <span className="text-white text-xs font-semibold drop-shadow-md">
            {reel.likes.length}
          </span>
        </button>
      </div>
    </Card>
  );
}

function UploadReelDialog({
  open,
  onOpenChange,
  trigger,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const { mutate: createReel, isPending } = useCreateReel();

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) {
        toast.error("Video must be less than 100MB");
        return;
      }
      if (!file.type.startsWith("video/")) {
        toast.error("Please select a video file");
        return;
      }
      setVideoFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a title");
      return;
    }
    if (!videoFile) {
      toast.error("Please select a video");
      return;
    }

    try {
      setIsUploading(true);
      const arrayBuffer = await videoFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
        (percentage) => {
          setUploadProgress(percentage);
        }
      );
      const videoUrl = blob.getDirectURL();

      createReel(
        {
          title: title.trim(),
          description: description.trim(),
          videoUrl,
        },
        {
          onSuccess: () => {
            toast.success("Reel uploaded successfully!");
            setTitle("");
            setDescription("");
            setVideoFile(null);
            setUploadProgress(0);
            onOpenChange(false);
          },
          onError: (error) => {
            toast.error(`Failed to upload reel: ${error.message}`);
          },
          onSettled: () => {
            setIsUploading(false);
          },
        }
      );
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to upload video");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-display">Upload Reel</DialogTitle>
            <DialogDescription>
              Share a short video with the community
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your reel a catchy title"
                maxLength={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us about your reel"
                maxLength={500}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="video">Video</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="video"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  disabled={isUploading}
                />
              </div>
              {videoFile && (
                <p className="text-sm text-muted-foreground">
                  Selected: {videoFile.name} (
                  {(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
                </p>
              )}
            </div>
            {isUploading && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Uploading video...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || isUploading}>
              {isUploading || isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
