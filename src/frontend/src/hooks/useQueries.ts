import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type {
  PostView,
  CommunityView,
  ProfileView,
  Comment,
  UserProfile,
  MediaItem,
} from "../backend";
import { Principal } from "@icp-sdk/core/principal";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useGetProfile(userId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<ProfileView>({
    queryKey: ["profile", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) throw new Error("Actor or userId not available");
      return actor.getProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useUpdateProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      username,
      bio,
      avatarUrl,
      isPrivate,
    }: {
      username: string;
      bio: string;
      avatarUrl: string;
      isPrivate: boolean;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateProfile(username, bio, avatarUrl, isPrivate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

// Post Queries
export function useGetAllPosts() {
  const { actor, isFetching } = useActor();

  return useQuery<PostView[]>({
    queryKey: ["posts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllPosts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserPosts(userId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<PostView[]>({
    queryKey: ["userPosts", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getUserPosts(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useGetCommunityPosts(communityId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<PostView[]>({
    queryKey: ["communityPosts", communityId?.toString()],
    queryFn: async () => {
      if (!actor || communityId === null) return [];
      return actor.getCommunityPosts(communityId);
    },
    enabled: !!actor && !isFetching && communityId !== null,
  });
}

export function useCreatePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      content,
      media,
      communityId,
    }: {
      content: string;
      media: MediaItem[];
      communityId: bigint | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createPost(content, media, communityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["communityPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}

export function useDeletePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deletePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["communityPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}

// Vote Mutations
export function useUpvotePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.upvotePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["communityPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}

export function useDownvotePost() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.downvotePost(postId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["communityPosts"] });
      queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}

// Comment Queries
export function useGetPostComments(postId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Comment[]>({
    queryKey: ["comments", postId?.toString()],
    queryFn: async () => {
      if (!actor || postId === null) return [];
      return actor.getPostComments(postId);
    },
    enabled: !!actor && !isFetching && postId !== null,
  });
}

export function useAddComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      content,
    }: {
      postId: bigint;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addComment(postId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", variables.postId.toString()],
      });
    },
  });
}

export function useDeleteComment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      postId,
      commentId,
    }: {
      postId: bigint;
      commentId: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteComment(postId, commentId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["comments", variables.postId.toString()],
      });
    },
  });
}

// Community Queries
export function useGetAllCommunities() {
  const { actor, isFetching } = useActor();

  return useQuery<CommunityView[]>({
    queryKey: ["communities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCommunities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCommunity(communityId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<CommunityView>({
    queryKey: ["community", communityId?.toString()],
    queryFn: async () => {
      if (!actor || communityId === null)
        throw new Error("Actor or communityId not available");
      return actor.getCommunity(communityId);
    },
    enabled: !!actor && !isFetching && communityId !== null,
  });
}

export function useCreateCommunity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      description,
    }: {
      name: string;
      description: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createCommunity(name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
    },
  });
}

export function useJoinCommunity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (communityId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.joinCommunity(communityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

export function useLeaveCommunity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (communityId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.leaveCommunity(communityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["communities"] });
      queryClient.invalidateQueries({ queryKey: ["community"] });
    },
  });
}

// Follow Mutations
export function useFollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.followUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.unfollowUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["followers"] });
      queryClient.invalidateQueries({ queryKey: ["following"] });
    },
  });
}

// Follower/Following Queries
export function useGetFollowers(userId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ["followers", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowers(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useGetFollowing(userId: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ["following", userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getFollowing(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

// Direct Messages
export function useGetAllConversations() {
  const { actor, isFetching } = useActor();

  return useQuery<Principal[]>({
    queryKey: ["conversations"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllConversations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetConversation(otherUser: Principal | null) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["conversation", otherUser?.toString()],
    queryFn: async () => {
      if (!actor || !otherUser) return [];
      return actor.getConversation(otherUser);
    },
    enabled: !!actor && !isFetching && !!otherUser,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });
}

export function useSendDirectMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      recipient,
      content,
    }: {
      recipient: Principal;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.sendDirectMessage(recipient, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({
        queryKey: ["conversation", variables.recipient.toString()],
      });
    },
  });
}

// Group Chats
export function useGetUserGroups() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserGroups();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetGroupMessages(groupId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["groupMessages", groupId?.toString()],
    queryFn: async () => {
      if (!actor || groupId === null) return [];
      return actor.getGroupMessages(groupId);
    },
    enabled: !!actor && !isFetching && groupId !== null,
    refetchInterval: 3000, // Poll every 3 seconds for new messages
  });
}

export function useCreateGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      description,
      members,
    }: {
      name: string;
      description: string;
      members: Principal[];
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createGroupChat(name, description, members);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

export function useSendGroupMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      content,
    }: {
      groupId: bigint;
      content: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.sendGroupMessage(groupId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["groupMessages", variables.groupId.toString()],
      });
    },
  });
}

export function useAddGroupMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      member,
    }: {
      groupId: bigint;
      member: Principal;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addGroupMember(groupId, member);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

export function useRemoveGroupMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      groupId,
      member,
    }: {
      groupId: bigint;
      member: Principal;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.removeGroupMember(groupId, member);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

export function useLeaveGroup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.leaveGroup(groupId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
    },
  });
}

// Reels
export function useGetAllReels() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ["reels"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReels();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateReel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      videoUrl,
    }: {
      title: string;
      description: string;
      videoUrl: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createReel(title, description, videoUrl);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reels"] });
    },
  });
}

export function useLikeReel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reelId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.likeReel(reelId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reels"] });
    },
  });
}

export function useUnlikeReel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (reelId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.unlikeReel(reelId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reels"] });
    },
  });
}

// Verification
export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGrantVerification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.grantVerification(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useRevokeVerification() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error("Actor not available");
      return actor.revokeVerification(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

// Admin Authentication
export function useAuthenticateAdmin() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      username,
      password,
    }: {
      username: string;
      password: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.authenticateAdmin(username, password);
    },
    onSuccess: (success) => {
      if (success) {
        queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
        queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
      }
    },
  });
}
