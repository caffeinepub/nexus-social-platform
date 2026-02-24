import { useState } from "react";
import { Principal } from "@icp-sdk/core/principal";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetUserGroups,
  useGetGroupMessages,
  useSendGroupMessage,
  useCreateGroup,
  useLeaveGroup,
  useGetProfile,
} from "../hooks/useQueries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { UsersRound, Send, ArrowLeft, Plus, LogOut, Users } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import VerifiedBadge from "../components/profile/VerifiedBadge";

export default function GroupsPage() {
  const { identity } = useInternetIdentity();
  const [selectedGroup, setSelectedGroup] = useState<bigint | null>(null);
  const [messageInput, setMessageInput] = useState("");
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const { data: groups = [], isLoading: groupsLoading } = useGetUserGroups();
  const { data: messages = [], isLoading: messagesLoading } =
    useGetGroupMessages(selectedGroup);
  const { mutate: sendMessage, isPending: isSending } = useSendGroupMessage();
  const { mutate: leaveGroup } = useLeaveGroup();

  const currentUserId = identity?.getPrincipal().toString() || "";

  const selectedGroupData = groups.find((g) => g.id === selectedGroup);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || selectedGroup === null) return;

    sendMessage(
      {
        groupId: selectedGroup,
        content: messageInput.trim(),
      },
      {
        onSuccess: () => {
          setMessageInput("");
        },
        onError: (error) => {
          toast.error(`Failed to send message: ${error.message}`);
        },
      }
    );
  };

  const handleLeaveGroup = () => {
    if (!selectedGroup) return;
    
    if (confirm(`Are you sure you want to leave this group?`)) {
      leaveGroup(selectedGroup, {
        onSuccess: () => {
          toast.success("Left group successfully");
          setSelectedGroup(null);
        },
        onError: (error) => {
          toast.error(`Failed to leave group: ${error.message}`);
        },
      });
    }
  };

  const sortedMessages = [...messages].sort(
    (a, b) => Number(a.timestamp) - Number(b.timestamp)
  );

  if (groupsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div>
        <Card className="border-2 border-border/50 shadow-lg">
          <CardContent className="py-16 text-center space-y-4">
            <div className="flex justify-center">
              <div className="rounded-full bg-primary/10 p-6">
                <UsersRound className="h-16 w-16 text-primary" />
              </div>
            </div>
            <h2 className="font-display text-3xl font-bold">
              No Groups Yet
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Create a group to start chatting with multiple people at once
            </p>
            <CreateGroupDialog
              open={createDialogOpen}
              onOpenChange={setCreateDialogOpen}
              trigger={
                <Button size="lg" className="mt-4">
                  <Plus className="h-5 w-5 mr-2" />
                  Create Group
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
          <h1 className="font-display text-3xl font-bold">Group Chats</h1>
          <p className="text-muted-foreground">
            Connect with multiple people at once
          </p>
        </div>
        <CreateGroupDialog
          open={createDialogOpen}
          onOpenChange={setCreateDialogOpen}
          trigger={
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Group
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-16rem)]">
        {/* Groups List */}
        <Card
          className={`border-2 border-border/50 shadow-lg ${
            selectedGroup !== null ? "hidden md:block" : ""
          }`}
        >
          <CardHeader>
            <CardTitle className="font-display">Your Groups</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[calc(100vh-20rem)]">
              {groups.map((group) => (
                <button
                  key={group.id.toString()}
                  onClick={() => setSelectedGroup(group.id)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border ${
                    selectedGroup === group.id ? "bg-muted" : ""
                  }`}
                >
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-semibold text-sm">{group.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {group.members.length} members
                    </p>
                  </div>
                </button>
              ))}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat View */}
        {selectedGroup !== null && selectedGroupData ? (
          <Card className="md:col-span-2 border-2 border-border/50 shadow-lg flex flex-col">
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedGroup(null)}
                    className="md:hidden"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">
                      {selectedGroupData.name}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {selectedGroupData.members.length} members •{" "}
                      {selectedGroupData.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLeaveGroup}
                  className="text-destructive hover:text-destructive"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Leave
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-4 min-h-0">
              <ScrollArea className="flex-1 pr-4">
                {messagesLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ) : sortedMessages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    No messages yet. Start the conversation!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedMessages.map((message) => {
                      const isOwnMessage =
                        message.sender.toString() === currentUserId;
                      const timestamp = new Date(
                        Number(message.timestamp) / 1000000
                      );

                      return (
                        <div
                          key={message.id.toString()}
                          className={`flex ${
                            isOwnMessage ? "justify-end" : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                              isOwnMessage
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                          >
                            {!isOwnMessage && (
                              <MessageSender senderId={message.sender} />
                            )}
                            <p className="text-sm break-words">
                              {message.content}
                            </p>
                            <p
                              className={`text-xs mt-1 ${
                                isOwnMessage
                                  ? "text-primary-foreground/70"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {formatDistanceToNow(timestamp, {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>

              <form onSubmit={handleSendMessage} className="flex gap-2 pt-4">
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1"
                  disabled={isSending}
                />
                <Button
                  type="submit"
                  disabled={isSending || !messageInput.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="hidden md:flex md:col-span-2 border-2 border-border/50 shadow-lg items-center justify-center">
            <div className="text-center space-y-4 p-8">
              <div className="flex justify-center">
                <div className="rounded-full bg-primary/10 p-6">
                  <UsersRound className="h-12 w-12 text-primary" />
                </div>
              </div>
              <h3 className="font-display text-2xl font-bold">
                Select a Group
              </h3>
              <p className="text-muted-foreground">
                Choose a group from the list to start chatting
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}

function MessageSender({ senderId }: { senderId: Principal }) {
  const { data: profile } = useGetProfile(senderId);

  return (
    <div className="flex items-center gap-1 mb-1">
      <p className="text-xs font-semibold">
        {profile?.username || `${senderId.toString().slice(0, 8)}...`}
      </p>
      {profile?.isVerified && <VerifiedBadge size="sm" />}
    </div>
  );
}

function CreateGroupDialog({
  open,
  onOpenChange,
  trigger,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.ReactNode;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { mutate: createGroup, isPending } = useCreateGroup();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a group name");
      return;
    }

    createGroup(
      {
        name: name.trim(),
        description: description.trim(),
        members: [], // Start with no additional members
      },
      {
        onSuccess: () => {
          toast.success("Group created successfully!");
          setName("");
          setDescription("");
          onOpenChange(false);
        },
        onError: (error) => {
          toast.error(`Failed to create group: ${error.message}`);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="font-display">Create New Group</DialogTitle>
            <DialogDescription>
              Create a group to chat with multiple people
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Group Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter group name"
                maxLength={50}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this group about?"
                maxLength={200}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Creating..." : "Create Group"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
