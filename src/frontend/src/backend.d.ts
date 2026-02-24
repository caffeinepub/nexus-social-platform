import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface GroupMessageView {
    id: bigint;
    content: string;
    sender: Principal;
    groupId: bigint;
    timestamp: bigint;
}
export interface Comment {
    id: bigint;
    content: string;
    user: string;
    timestamp: Time;
}
export interface PostView {
    id: bigint;
    upvotes: Array<Principal>;
    media: Array<MediaItem>;
    content: string;
    communityId?: bigint;
    author: Principal;
    timestamp: bigint;
    downvotes: Array<Principal>;
}
export interface CommunityView {
    id: bigint;
    members: Array<Principal>;
    name: string;
    description: string;
    topics: Array<Topic>;
}
export interface MediaItem {
    url: string;
    mediaType: MediaType;
}
export interface ReelView {
    id: bigint;
    title: string;
    description: string;
    author: Principal;
    likes: Array<Principal>;
    timestamp: bigint;
    videoUrl: string;
}
export interface ProfileView {
    bio: string;
    username: string;
    isVerified: boolean;
    isPrivate: boolean;
    avatarUrl: string;
    followers: Array<Principal>;
    following: Array<Principal>;
}
export interface GroupChatView {
    id: bigint;
    creator: Principal;
    members: Array<Principal>;
    name: string;
    description: string;
}
export interface Topic {
    name: string;
    description: string;
}
export interface DirectMessageView {
    id: bigint;
    content: string;
    recipient: Principal;
    sender: Principal;
    timestamp: bigint;
}
export interface UserProfile {
    bio: string;
    username: string;
    avatarUrl: string;
}
export enum MediaType {
    pdf = "pdf",
    video = "video",
    image = "image"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: bigint, content: string): Promise<bigint>;
    addGroupMember(groupId: bigint, member: Principal): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    authenticateAdmin(username: string, password: string): Promise<boolean>;
    createCommunity(name: string, description: string): Promise<bigint>;
    createGroupChat(name: string, description: string, members: Array<Principal>): Promise<bigint>;
    createPost(content: string, media: Array<MediaItem>, communityId: bigint | null): Promise<bigint>;
    createProfile(username: string, bio: string, avatarUrl: string, isPrivate: boolean): Promise<void>;
    createReel(title: string, description: string, videoUrl: string): Promise<bigint>;
    deleteComment(postId: bigint, commentId: bigint): Promise<void>;
    deletePost(postId: bigint): Promise<void>;
    deleteReel(reelId: bigint): Promise<void>;
    downvotePost(postId: bigint): Promise<void>;
    followUser(userId: Principal): Promise<void>;
    getAllCommunities(): Promise<Array<CommunityView>>;
    getAllConversations(): Promise<Array<Principal>>;
    getAllPosts(): Promise<Array<PostView>>;
    getAllReels(): Promise<Array<ReelView>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCommunity(id: bigint): Promise<CommunityView>;
    getCommunityPosts(communityId: bigint): Promise<Array<PostView>>;
    getCommunityTopics(communityId: bigint): Promise<Array<Topic>>;
    getConversation(otherUser: Principal): Promise<Array<DirectMessageView>>;
    getFollowers(userId: Principal): Promise<Array<Principal>>;
    getFollowing(userId: Principal): Promise<Array<Principal>>;
    getGroupMessages(groupId: bigint): Promise<Array<GroupMessageView>>;
    getMembers(communityId: bigint): Promise<Array<Principal>>;
    getPostComments(postId: bigint): Promise<Array<Comment>>;
    getPostVoteCount(_postId: bigint): Promise<bigint>;
    getProfile(id: Principal): Promise<ProfileView>;
    getUserGroups(): Promise<Array<GroupChatView>>;
    getUserPosts(userId: Principal): Promise<Array<PostView>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserReels(userId: Principal): Promise<Array<ReelView>>;
    grantVerification(userId: Principal): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    joinCommunity(communityId: bigint): Promise<void>;
    leaveCommunity(communityId: bigint): Promise<void>;
    leaveGroup(groupId: bigint): Promise<void>;
    likeReel(reelId: bigint): Promise<void>;
    removeGroupMember(groupId: bigint, member: Principal): Promise<void>;
    revokeVerification(userId: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendDirectMessage(recipient: Principal, content: string): Promise<bigint>;
    sendGroupMessage(groupId: bigint, content: string): Promise<bigint>;
    unfollowUser(userId: Principal): Promise<void>;
    unlikeReel(reelId: bigint): Promise<void>;
    updateProfile(username: string, bio: string, avatarUrl: string, isPrivate: boolean): Promise<void>;
    upvotePost(postId: bigint): Promise<void>;
}
