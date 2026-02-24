import { useState, useEffect } from "react";
import { useUpdateProfile, useGetProfile } from "../../hooks/useQueries";
import { ExternalBlob } from "../../backend";
import type { UserProfile } from "../../backend";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Upload, Lock } from "lucide-react";
import { toast } from "sonner";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentProfile: UserProfile;
}

export default function EditProfileDialog({
  open,
  onOpenChange,
  currentProfile,
}: EditProfileDialogProps) {
  const { identity } = useInternetIdentity();
  const currentUserId = identity?.getPrincipal();

  const { data: fullProfile } = useGetProfile(currentUserId || null);

  const [username, setUsername] = useState(currentProfile.username);
  const [bio, setBio] = useState(currentProfile.bio);
  const [isPrivate, setIsPrivate] = useState(fullProfile?.isPrivate || false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(currentProfile.avatarUrl);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const { mutate: updateProfile, isPending } = useUpdateProfile();

  // Update isPrivate when fullProfile loads
  useEffect(() => {
    if (fullProfile) {
      setIsPrivate(fullProfile.isPrivate);
    }
  }, [fullProfile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Avatar must be less than 5MB");
        return;
      }
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }

    try {
      let avatarUrl = currentProfile.avatarUrl;

      if (avatarFile) {
        setIsUploading(true);
        const arrayBuffer = await avatarFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
          (percentage) => {
            setUploadProgress(percentage);
          }
        );
        avatarUrl = blob.getDirectURL();
      }

      updateProfile(
        {
          username: username.trim(),
          bio: bio.trim(),
          avatarUrl,
          isPrivate,
        },
        {
          onSuccess: () => {
            toast.success("Profile updated successfully!");
            onOpenChange(false);
          },
          onError: (error) => {
            toast.error(`Failed to update profile: ${error.message}`);
          },
          onSettled: () => {
            setIsUploading(false);
          },
        }
      );
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to upload avatar");
    }
  };

  const initials = username
    ? username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Edit Profile
          </DialogTitle>
          <DialogDescription>
            Update your profile information and privacy settings.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-24 w-24 border-4 border-primary/20">
              <AvatarImage src={avatarPreview || ""} />
              <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <Label
              htmlFor="avatar-upload-edit"
              className="cursor-pointer text-sm text-primary hover:text-primary/80 flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              Change Avatar
            </Label>
            <input
              id="avatar-upload-edit"
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div>
            <Label htmlFor="username-edit">Username</Label>
            <Input
              id="username-edit"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="johndoe"
              maxLength={50}
              required
            />
          </div>

          <div>
            <Label htmlFor="bio-edit">Bio</Label>
            <Textarea
              id="bio-edit"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about yourself..."
              rows={3}
              maxLength={200}
            />
          </div>

          <div className="flex items-center justify-between space-x-2 border-2 border-border/50 rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-0.5">
                <Label
                  htmlFor="private-mode"
                  className="text-base font-semibold cursor-pointer"
                >
                  Private Account
                </Label>
                <p className="text-sm text-muted-foreground">
                  Only your followers can see your posts
                </p>
              </div>
            </div>
            <Switch
              id="private-mode"
              checked={isPrivate}
              onCheckedChange={setIsPrivate}
            />
          </div>

          {isUploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Uploading avatar...</span>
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

          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending || isUploading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || isUploading}>
              {isPending || isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
