import { useState } from "react";
import { Principal } from "@icp-sdk/core/principal";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllConversations,
  useGetConversation,
  useSendDirectMessage,
  useGetProfile,
} from "../hooks/useQueries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import VerifiedBadge from "../components/profile/VerifiedBadge";

export default function MessagesPage() {
  const { identity } = useInternetIdentity();
  const [selectedConversation, setSelectedConversation] =
    useState<Principal | null>(null);
  const [messageInput, setMessageInput] = useState("");

  const { data: conversations = [], isLoading: conversationsLoading } =
    useGetAllConversations();
  const { data: messages = [], isLoading: messagesLoading } =
    useGetConversation(selectedConversation);
  const { mutate: sendMessage, isPending: isSending } = useSendDirectMessage();

  const currentUserId = identity?.getPrincipal().toString() || "";

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversation) return;

    sendMessage(
      {
        recipient: selectedConversation,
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

  const sortedMessages = [...messages].sort(
    (a, b) => Number(a.timestamp) - Number(b.timestamp)
  );

  if (conversationsLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (conversations.length === 0 && !selectedConversation) {
    return (
      <Card className="border-2 border-border/50 shadow-lg">
        <CardContent className="py-16 text-center space-y-4">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <MessageCircle className="h-16 w-16 text-primary" />
            </div>
          </div>
          <h2 className="font-display text-3xl font-bold">No Messages Yet</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Start a conversation by visiting someone's profile and clicking
            "Message"
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-[calc(100vh-12rem)]">
      {/* Conversations List */}
      <Card
        className={`border-2 border-border/50 shadow-lg ${
          selectedConversation ? "hidden md:block" : ""
        }`}
      >
        <CardHeader>
          <CardTitle className="font-display">Messages</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-16rem)]">
            {conversations.map((conversationPrincipal) => (
              <ConversationItem
                key={conversationPrincipal.toString()}
                userId={conversationPrincipal}
                isSelected={
                  selectedConversation?.toString() ===
                  conversationPrincipal.toString()
                }
                onClick={() => setSelectedConversation(conversationPrincipal)}
              />
            ))}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat View */}
      {selectedConversation ? (
        <Card className="md:col-span-2 border-2 border-border/50 shadow-lg flex flex-col">
          <ChatHeader
            userId={selectedConversation}
            onBack={() => setSelectedConversation(null)}
          />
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
                  No messages yet. Say hello!
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedMessages.map((message) => {
                    const isOwnMessage =
                      message.sender.toString() === currentUserId;
                    const timestamp = new Date(Number(message.timestamp) / 1000000);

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
              <Button type="submit" disabled={isSending || !messageInput.trim()}>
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
                <MessageCircle className="h-12 w-12 text-primary" />
              </div>
            </div>
            <h3 className="font-display text-2xl font-bold">
              Select a Conversation
            </h3>
            <p className="text-muted-foreground">
              Choose a conversation from the list to start messaging
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}

function ConversationItem({
  userId,
  isSelected,
  onClick,
}: {
  userId: Principal;
  isSelected: boolean;
  onClick: () => void;
}) {
  const { data: profile } = useGetProfile(userId);

  const initials = profile?.username
    ? profile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : userId.toString().slice(0, 2).toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-4 hover:bg-muted/50 transition-colors border-b border-border ${
        isSelected ? "bg-muted" : ""
      }`}
    >
      <Avatar className="h-12 w-12 border-2 border-primary/20">
        <AvatarImage src={profile?.avatarUrl || ""} />
        <AvatarFallback className="bg-primary/10 text-primary">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 text-left">
        <div className="flex items-center gap-1">
          <p className="font-semibold text-sm">
            {profile?.username || `${userId.toString().slice(0, 8)}...`}
          </p>
          {profile?.isVerified && <VerifiedBadge size="sm" />}
        </div>
      </div>
    </button>
  );
}

function ChatHeader({
  userId,
  onBack,
}: {
  userId: Principal;
  onBack: () => void;
}) {
  const { data: profile } = useGetProfile(userId);

  const initials = profile?.username
    ? profile.username
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : userId.toString().slice(0, 2).toUpperCase();

  return (
    <CardHeader className="border-b border-border">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="md:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10 border-2 border-primary/20">
          <AvatarImage src={profile?.avatarUrl || ""} />
          <AvatarFallback className="bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <div className="flex items-center gap-1">
            <CardTitle className="text-lg">
              {profile?.username || `${userId.toString().slice(0, 8)}...`}
            </CardTitle>
            {profile?.isVerified && <VerifiedBadge size="sm" />}
          </div>
        </div>
      </div>
    </CardHeader>
  );
}
