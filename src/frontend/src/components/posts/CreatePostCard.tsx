import { useState } from "react";
import { useCreatePost, useGetAllCommunities } from "../../hooks/useQueries";
import { ExternalBlob, MediaType } from "../../backend";
import type { MediaItem } from "../../backend";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetCallerUserProfile } from "../../hooks/useQueries";
import { Loader2, X, Video, FileText, ImageIcon } from "lucide-react";
import { toast } from "sonner";

type MediaFile = {
  file: File;
  preview: string;
  type: MediaType;
};

export default function CreatePostCard() {
  const [content, setContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(
    null
  );
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const { data: userProfile } = useGetCallerUserProfile();
  const { data: communities = [] } = useGetAllCommunities();
  const { mutate: createPost, isPending } = useCreatePost();

  const initials = userProfile?.username
    ? userProfile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: MediaType
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    for (const file of files) {
      if (type === MediaType.image && file.size > 10 * 1024 * 1024) {
        toast.error("Images must be less than 10MB");
        continue;
      }
      if (type === MediaType.video && file.size > 100 * 1024 * 1024) {
        toast.error("Videos must be less than 100MB");
        continue;
      }
      if (type === MediaType.pdf && file.size > 20 * 1024 * 1024) {
        toast.error("PDFs must be less than 20MB");
        continue;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaFiles((prev) => [
          ...prev,
          {
            file,
            preview: reader.result as string,
            type,
          },
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveMedia = (index: number) => {
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim() && mediaFiles.length === 0) {
      toast.error("Please add some content or media");
      return;
    }

    try {
      setIsUploading(true);
      const uploadedMedia: MediaItem[] = [];

      for (const mediaFile of mediaFiles) {
        const arrayBuffer = await mediaFile.file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
          (percentage) => {
            setUploadProgress(percentage);
          }
        );
        const url = blob.getDirectURL();
        uploadedMedia.push({
          url,
          mediaType: mediaFile.type,
        });
      }

      const communityId = selectedCommunity ? BigInt(selectedCommunity) : null;

      createPost(
        {
          content: content.trim(),
          media: uploadedMedia,
          communityId,
        },
        {
          onSuccess: () => {
            toast.success("Post created successfully!");
            setContent("");
            setMediaFiles([]);
            setSelectedCommunity(null);
          },
          onError: (error) => {
            toast.error(`Failed to create post: ${error.message}`);
          },
          onSettled: () => {
            setIsUploading(false);
          },
        }
      );
    } catch (error) {
      setIsUploading(false);
      toast.error("Failed to upload media");
    }
  };

  return (
    <Card className="border-2 border-border/50 shadow-lg mb-6">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-3">
            <Avatar className="h-10 w-10 border-2 border-primary/20">
              <AvatarImage src={userProfile?.avatarUrl || ""} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your thoughts, photos, videos, or documents..."
                className="min-h-[100px] resize-none border-0 bg-muted/50 focus-visible:ring-1"
                maxLength={1000}
              />

              {mediaFiles.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {mediaFiles.map((mediaFile, index) => (
                    <div key={index} className="relative group">
                      {mediaFile.type === MediaType.image && (
                        <img
                          src={mediaFile.preview}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      )}
                      {mediaFile.type === MediaType.video && (
                        <video
                          src={mediaFile.preview}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      )}
                      {mediaFile.type === MediaType.pdf && (
                        <div className="w-full h-32 flex items-center justify-center bg-muted rounded-lg">
                          <div className="text-center">
                            <FileText className="h-8 w-8 mx-auto text-primary" />
                            <p className="text-xs mt-1 truncate px-2">
                              {mediaFile.file.name}
                            </p>
                          </div>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(index)}
                        className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {isUploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Uploading media...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <label
                htmlFor="post-image"
                className="cursor-pointer text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                title="Add photo"
              >
                <ImageIcon className="h-5 w-5" />
              </label>
              <input
                id="post-image"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handleFileChange(e, MediaType.image)}
                className="hidden"
              />

              <label
                htmlFor="post-video"
                className="cursor-pointer text-muted-foreground hover:text-primary transition-colors"
                title="Add video"
              >
                <Video className="h-5 w-5" />
              </label>
              <input
                id="post-video"
                type="file"
                accept="video/*"
                onChange={(e) => handleFileChange(e, MediaType.video)}
                className="hidden"
              />

              <label
                htmlFor="post-pdf"
                className="cursor-pointer text-muted-foreground hover:text-primary transition-colors"
                title="Add document"
              >
                <FileText className="h-5 w-5" />
              </label>
              <input
                id="post-pdf"
                type="file"
                accept="application/pdf"
                onChange={(e) => handleFileChange(e, MediaType.pdf)}
                className="hidden"
              />

              {communities.length > 0 && (
                <Select
                  value={selectedCommunity || "none"}
                  onValueChange={(value) =>
                    setSelectedCommunity(value === "none" ? null : value)
                  }
                >
                  <SelectTrigger className="w-[200px] h-9">
                    <SelectValue placeholder="Select community" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No community</SelectItem>
                    {communities.map((community) => (
                      <SelectItem
                        key={community.id.toString()}
                        value={community.id.toString()}
                      >
                        {community.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <Button
              type="submit"
              disabled={isPending || isUploading}
              className="font-semibold"
            >
              {isPending || isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                "Post"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
