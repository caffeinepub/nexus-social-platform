import Time "mo:core/Time";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import List "mo:core/List";
import MixinStorage "blob-storage/Mixin";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();
  var postIdCounter = 0;
  var commentIdCounter = 0;
  var communityIdCounter = 0;
  var messageIdCounter = 0;
  var groupIdCounter = 0;
  var reelIdCounter = 0;
  var adminRegistered = false;

  public type UserProfile = {
    username : Text;
    bio : Text;
    avatarUrl : Text;
  };

  public type Profile = {
    username : Text;
    bio : Text;
    avatarUrl : Text;
    followers : Set.Set<Principal>;
    following : Set.Set<Principal>;
    isPrivate : Bool;
    isVerified : Bool;
  };

  public type MediaType = {
    #image;
    #video;
    #pdf;
  };

  public type MediaItem = {
    url : Text;
    mediaType : MediaType;
  };

  public type Post = {
    id : Nat;
    author : Principal;
    content : Text;
    media : [MediaItem];
    timestamp : Int;
    upvotes : Set.Set<Principal>;
    downvotes : Set.Set<Principal>;
    communityId : ?Nat;
  };

  public type Comment = {
    id : Nat;
    user : Text;
    content : Text;
    timestamp : Time.Time;
  };

  public type Topic = {
    name : Text;
    description : Text;
  };

  public type Community = {
    id : Nat;
    name : Text;
    description : Text;
    members : Set.Set<Principal>;
    topics : Set.Set<Topic>;
  };

  public type DirectMessage = {
    id : Nat;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
  };

  public type GroupChat = {
    id : Nat;
    name : Text;
    description : Text;
    creator : Principal;
    members : Set.Set<Principal>;
  };

  public type GroupMessage = {
    id : Nat;
    groupId : Nat;
    sender : Principal;
    content : Text;
    timestamp : Int;
  };

  public type Reel = {
    id : Nat;
    title : Text;
    description : Text;
    videoUrl : Text;
    author : Principal;
    timestamp : Int;
    likes : Set.Set<Principal>;
  };

  public type CommunityView = {
    id : Nat;
    name : Text;
    description : Text;
    members : [Principal];
    topics : [Topic];
  };

  public type ProfileView = {
    username : Text;
    bio : Text;
    avatarUrl : Text;
    followers : [Principal];
    following : [Principal];
    isPrivate : Bool;
    isVerified : Bool;
  };

  public type PostView = {
    id : Nat;
    author : Principal;
    content : Text;
    media : [MediaItem];
    timestamp : Int;
    upvotes : [Principal];
    downvotes : [Principal];
    communityId : ?Nat;
  };

  public type DirectMessageView = {
    id : Nat;
    sender : Principal;
    recipient : Principal;
    content : Text;
    timestamp : Int;
  };

  public type GroupChatView = {
    id : Nat;
    name : Text;
    description : Text;
    creator : Principal;
    members : [Principal];
  };

  public type GroupMessageView = {
    id : Nat;
    groupId : Nat;
    sender : Principal;
    content : Text;
    timestamp : Int;
  };

  public type ReelView = {
    id : Nat;
    title : Text;
    description : Text;
    videoUrl : Text;
    author : Principal;
    timestamp : Int;
    likes : [Principal];
  };

  module Post {
    public func compare(p1 : Post, p2 : Post) : Order.Order {
      Nat.compare(p1.id, p2.id);
    };

    public func compareByTimestamp(p1 : Post, p2 : Post) : Order.Order {
      Int.compare(p1.timestamp, p2.timestamp);
    };
  };

  module PostView {
    public func compareByTimestamp(p1 : PostView, p2 : PostView) : Order.Order {
      Int.compare(p1.timestamp, p2.timestamp);
    };
  };

  module Community {
    public func compareByMemberCount(c1 : Community, c2 : Community) : Order.Order {
      Nat.compare(c1.members.size(), c2.members.size());
    };
  };

  // Core Data Structures
  let userProfiles = Map.empty<Principal, UserProfile>();
  let profiles = Map.empty<Principal, Profile>();
  let posts = Map.empty<Nat, Post>();
  let comments = Map.empty<Nat, List.List<Comment>>();
  let communities = Map.empty<Nat, Community>();
  let directMessages = Map.empty<Nat, DirectMessage>();
  let groupChats = Map.empty<Nat, GroupChat>();
  let groupMessages = Map.empty<Nat, GroupMessage>();
  let reels = Map.empty<Nat, Reel>();

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Required Functions for Frontend
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin-Only Verification Functions
  public shared ({ caller }) func grantVerification(userId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can grant verification");
    };
    switch (profiles.get(userId)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) {
        let updatedProfile : Profile = {
          profile with isVerified = true;
        };
        profiles.add(userId, updatedProfile);
      };
    };
  };

  public shared ({ caller }) func revokeVerification(userId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can revoke verification");
    };
    switch (profiles.get(userId)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) {
        let updatedProfile : Profile = {
          profile with isVerified = false;
        };
        profiles.add(userId, updatedProfile);
      };
    };
  };

  // Communities
  public query ({ caller }) func getCommunity(id : Nat) : async CommunityView {
    switch (communities.get(id)) {
      case (null) { Runtime.trap("Community does not exist") };
      case (?community) {
        {
          id = community.id;
          name = community.name;
          description = community.description;
          members = community.members.toArray();
          topics = community.topics.toArray();
        };
      };
    };
  };

  public shared ({ caller }) func createCommunity(name : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create communities");
    };
    let community : Community = {
      id = communityIdCounter;
      name;
      description;
      members = Set.empty<Principal>();
      topics = Set.empty<Topic>();
    };
    communities.add(communityIdCounter, community);
    communityIdCounter += 1;
    communityIdCounter - 1;
  };

  public shared ({ caller }) func joinCommunity(communityId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join communities");
    };
    switch (communities.get(communityId)) {
      case (null) { Runtime.trap("Community not found") };
      case (?community) {
        community.members.add(caller);
        communities.add(communityId, community);
      };
    };
  };

  public shared ({ caller }) func leaveCommunity(communityId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can leave communities");
    };
    switch (communities.get(communityId)) {
      case (null) { Runtime.trap("Community not found") };
      case (?community) {
        community.members.remove(caller);
        communities.add(communityId, community);
      };
    };
  };

  public query ({ caller }) func getAllCommunities() : async [CommunityView] {
    communities.values().toArray().map(
      func(community) {
        {
          id = community.id;
          name = community.name;
          description = community.description;
          members = community.members.toArray();
          topics = community.topics.toArray();
        };
      }
    );
  };

  public query ({ caller }) func getMembers(communityId : Nat) : async [Principal] {
    switch (communities.get(communityId)) {
      case (null) { Runtime.trap("Community not found") };
      case (?community) { community.members.toArray() };
    };
  };

  public query ({ caller }) func getCommunityPosts(communityId : Nat) : async [PostView] {
    let filteredPosts = posts.values().toArray().map(
      func(post) {
        {
          id = post.id;
          author = post.author;
          content = post.content;
          media = post.media;
          timestamp = post.timestamp;
          upvotes = post.upvotes.toArray();
          downvotes = post.downvotes.toArray();
          communityId = post.communityId;
        };
      }
    ).filter(
      func(post) {
        switch (post.communityId) {
          case (?id) { id == communityId };
          case (null) { false };
        };
      }
    );
    filteredPosts;
  };

  public query ({ caller }) func getCommunityTopics(communityId : Nat) : async [Topic] {
    switch (communities.get(communityId)) {
      case (null) { Runtime.trap("Community not found") };
      case (?community) { community.topics.toArray() };
    };
  };

  // Profiles
  public shared ({ caller }) func createProfile(username : Text, bio : Text, avatarUrl : Text, isPrivate : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    let newProfile : Profile = {
      username;
      bio;
      avatarUrl;
      followers = Set.empty<Principal>();
      following = Set.empty<Principal>();
      isPrivate;
      isVerified = false;
    };
    profiles.add(caller, newProfile);
  };

  public shared ({ caller }) func updateProfile(username : Text, bio : Text, avatarUrl : Text, isPrivate : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?existingProfile) {
        let updatedProfile : Profile = {
          username;
          bio;
          avatarUrl;
          followers = existingProfile.followers;
          following = existingProfile.following;
          isPrivate;
          isVerified = existingProfile.isVerified;
        };
        profiles.add(caller, updatedProfile);
      };
    };
  };

  public query ({ caller }) func getProfile(id : Principal) : async ProfileView {
    switch (profiles.get(id)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) {
        if (profile.isPrivate and not profile.followers.contains(caller) and caller != id and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Private profile - only followers can view this profile");
        };
        {
          username = profile.username;
          bio = profile.bio;
          avatarUrl = profile.avatarUrl;
          followers = profile.followers.toArray();
          following = profile.following.toArray();
          isPrivate = profile.isPrivate;
          isVerified = profile.isVerified;
        };
      };
    };
  };

  public shared ({ caller }) func followUser(userId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can follow others");
    };
    if (caller == userId) { Runtime.trap("Cannot follow yourself") };
    switch (profiles.get(userId), profiles.get(caller)) {
      case (null, _) { Runtime.trap("Target user does not exist") };
      case (_, null) { Runtime.trap("Caller profile does not exist") };
      case (?targetProfile, ?callerProfile) {
        targetProfile.followers.add(caller);
        callerProfile.following.add(userId);
        profiles.add(userId, targetProfile);
        profiles.add(caller, callerProfile);
      };
    };
  };

  public shared ({ caller }) func unfollowUser(userId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow others");
    };
    if (caller == userId) { Runtime.trap("Cannot unfollow yourself") };
    switch (profiles.get(userId), profiles.get(caller)) {
      case (null, _) { Runtime.trap("Target user does not exist") };
      case (_, null) { Runtime.trap("Caller profile does not exist") };
      case (?targetProfile, ?callerProfile) {
        targetProfile.followers.remove(caller);
        callerProfile.following.remove(userId);
        profiles.add(userId, targetProfile);
        profiles.add(caller, callerProfile);
      };
    };
  };

  public query ({ caller }) func getFollowers(userId : Principal) : async [Principal] {
    switch (profiles.get(userId)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile.followers.toArray() };
    };
  };

  public query ({ caller }) func getFollowing(userId : Principal) : async [Principal] {
    switch (profiles.get(userId)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile.following.toArray() };
    };
  };

  // Posts with Multi-Media Support
  public shared ({ caller }) func createPost(content : Text, media : [MediaItem], communityId : ?Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };
    let newPost : Post = {
      id = postIdCounter;
      author = caller;
      content;
      media;
      timestamp = Time.now();
      upvotes = Set.empty<Principal>();
      downvotes = Set.empty<Principal>();
      communityId;
    };
    posts.add(postIdCounter, newPost);
    postIdCounter += 1;
    postIdCounter - 1;
  };

  public shared ({ caller }) func deletePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        if (post.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Not authorized to delete this post");
        };
      };
    };
    posts.remove(postId);
  };

  public query ({ caller }) func getAllPosts() : async [PostView] {
    posts.values().toArray().map(
      func(post) {
        {
          id = post.id;
          author = post.author;
          content = post.content;
          media = post.media;
          timestamp = post.timestamp;
          upvotes = post.upvotes.toArray();
          downvotes = post.downvotes.toArray();
          communityId = post.communityId;
        };
      }
    ).sort(PostView.compareByTimestamp);
  };

  public query ({ caller }) func getUserPosts(userId : Principal) : async [PostView] {
    posts.values().toArray().map(
      func(post) {
        {
          id = post.id;
          author = post.author;
          content = post.content;
          media = post.media;
          timestamp = post.timestamp;
          upvotes = post.upvotes.toArray();
          downvotes = post.downvotes.toArray();
          communityId = post.communityId;
        };
      }
    ).filter(
      func(post) { post.author == userId }
    );
  };

  // Voting
  public shared ({ caller }) func upvotePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can vote on posts");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        post.downvotes.remove(caller);
        post.upvotes.add(caller);
        posts.add(postId, post);
      };
    };
  };

  public shared ({ caller }) func downvotePost(postId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can vote on posts");
    };
    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        post.upvotes.remove(caller);
        post.downvotes.add(caller);
        posts.add(postId, post);
      };
    };
  };

  public query ({ caller }) func getPostVoteCount(_postId : Nat) : async Int {
    switch (posts.get(_postId)) {
      case (null) { Runtime.trap("Post does not exist") };
      case (?post) {
        post.upvotes.size().toInt() - post.downvotes.size().toInt();
      };
    };
  };

  // Comments
  public shared ({ caller }) func addComment(postId : Nat, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add comments");
    };
    let comment : Comment = {
      id = commentIdCounter;
      user = caller.toText();
      content;
      timestamp = Time.now();
    };

    let postComments = switch (comments.get(postId)) {
      case (null) { List.empty<Comment>() };
      case (?existingComments) { existingComments };
    };
    postComments.add(comment);
    comments.add(postId, postComments);
    commentIdCounter += 1;
    commentIdCounter - 1;
  };

  public query ({ caller }) func getPostComments(postId : Nat) : async [Comment] {
    switch (comments.get(postId)) {
      case (null) { [] };
      case (?postComments) { postComments.toArray() };
    };
  };

  public shared ({ caller }) func deleteComment(postId : Nat, commentId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete comments");
    };
    switch (comments.get(postId)) {
      case (null) { Runtime.trap("No comments found for this post") };
      case (?postComments) {
        let commentToDelete = postComments.toArray().find(func(c : Comment) : Bool { c.id == commentId });
        switch (commentToDelete) {
          case (null) { Runtime.trap("Comment not found") };
          case (?comment) {
            if (comment.user != caller.toText() and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Not authorized to delete this comment");
            };
          };
        };

        let filteredComments = postComments.filter(
          func(comment) { comment.id != commentId }
        );
        comments.add(postId, filteredComments);
      };
    };
  };

  // Direct Messaging
  public shared ({ caller }) func sendDirectMessage(recipient : Principal, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    if (caller == recipient) {
      Runtime.trap("Cannot send message to yourself");
    };
    let message : DirectMessage = {
      id = messageIdCounter;
      sender = caller;
      recipient;
      content;
      timestamp = Time.now();
    };
    directMessages.add(messageIdCounter, message);
    messageIdCounter += 1;
    messageIdCounter - 1;
  };

  public query ({ caller }) func getConversation(otherUser : Principal) : async [DirectMessageView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };
    directMessages.values().toArray().map(
      func(msg) : DirectMessageView {
        {
          id = msg.id;
          sender = msg.sender;
          recipient = msg.recipient;
          content = msg.content;
          timestamp = msg.timestamp;
        };
      }
    ).filter(
      func(msg) {
        (msg.sender == caller and msg.recipient == otherUser) or (msg.sender == otherUser and msg.recipient == caller)
      }
    );
  };

  public query ({ caller }) func getAllConversations() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view conversations");
    };
    let conversationPartners = Set.empty<Principal>();
    for (msg in directMessages.values()) {
      if (msg.sender == caller) {
        conversationPartners.add(msg.recipient);
      } else if (msg.recipient == caller) {
        conversationPartners.add(msg.sender);
      };
    };
    conversationPartners.toArray();
  };

  // Group Chats
  public shared ({ caller }) func createGroupChat(name : Text, description : Text, members : [Principal]) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create group chats");
    };
    let memberSet = Set.empty<Principal>();
    memberSet.add(caller); // Creator is always a member
    for (member in members.vals()) {
      memberSet.add(member);
    };
    let group : GroupChat = {
      id = groupIdCounter;
      name;
      description;
      creator = caller;
      members = memberSet;
    };
    groupChats.add(groupIdCounter, group);
    groupIdCounter += 1;
    groupIdCounter - 1;
  };

  public shared ({ caller }) func addGroupMember(groupId : Nat, member : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add members");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (group.creator != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Only the group creator can add members");
        };
        group.members.add(member);
        groupChats.add(groupId, group);
      };
    };
  };

  public shared ({ caller }) func removeGroupMember(groupId : Nat, member : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove members");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (group.creator != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Only the group creator can remove members");
        };
        if (member == group.creator) {
          Runtime.trap("Cannot remove the group creator");
        };
        group.members.remove(member);
        groupChats.add(groupId, group);
      };
    };
  };

  public shared ({ caller }) func sendGroupMessage(groupId : Nat, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Only group members can send messages");
        };
        let message : GroupMessage = {
          id = messageIdCounter;
          groupId;
          sender = caller;
          content;
          timestamp = Time.now();
        };
        groupMessages.add(messageIdCounter, message);
        messageIdCounter += 1;
        messageIdCounter - 1;
      };
    };
  };

  public query ({ caller }) func getGroupMessages(groupId : Nat) : async [GroupMessageView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (not group.members.contains(caller)) {
          Runtime.trap("Only group members can view messages");
        };
        groupMessages.values().toArray().map(
          func(msg) : GroupMessageView {
            {
              id = msg.id;
              groupId = msg.groupId;
              sender = msg.sender;
              content = msg.content;
              timestamp = msg.timestamp;
            };
          }
        ).filter(
          func(msg) { msg.groupId == groupId }
        );
      };
    };
  };

  public query ({ caller }) func getUserGroups() : async [GroupChatView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view groups");
    };
    groupChats.values().toArray().map(
      func(group) : GroupChatView {
        {
          id = group.id;
          name = group.name;
          description = group.description;
          creator = group.creator;
          members = group.members.toArray();
        };
      }
    ).filter(
      func(group) {
        let membersSet = Set.fromArray(group.members);
        membersSet.contains(caller);
      }
    );
  };

  public shared ({ caller }) func leaveGroup(groupId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can leave groups");
    };
    switch (groupChats.get(groupId)) {
      case (null) { Runtime.trap("Group not found") };
      case (?group) {
        if (caller == group.creator) {
          Runtime.trap("Group creator cannot leave the group");
        };
        group.members.remove(caller);
        groupChats.add(groupId, group);
      };
    };
  };

  // Reels
  public shared ({ caller }) func createReel(title : Text, description : Text, videoUrl : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create reels");
    };
    let reel : Reel = {
      id = reelIdCounter;
      title;
      description;
      videoUrl;
      author = caller;
      timestamp = Time.now();
      likes = Set.empty<Principal>();
    };
    reels.add(reelIdCounter, reel);
    reelIdCounter += 1;
    reelIdCounter - 1;
  };

  public query ({ caller }) func getAllReels() : async [ReelView] {
    reels.values().toArray().map(
      func(reel) : ReelView {
        {
          id = reel.id;
          title = reel.title;
          description = reel.description;
          videoUrl = reel.videoUrl;
          author = reel.author;
          timestamp = reel.timestamp;
          likes = reel.likes.toArray();
        };
      }
    );
  };

  public query ({ caller }) func getUserReels(userId : Principal) : async [ReelView] {
    reels.values().toArray().map(
      func(reel) : ReelView {
        {
          id = reel.id;
          title = reel.title;
          description = reel.description;
          videoUrl = reel.videoUrl;
          author = reel.author;
          timestamp = reel.timestamp;
          likes = reel.likes.toArray();
        };
      }
    ).filter(
      func(reel) { reel.author == userId }
    );
  };

  public shared ({ caller }) func likeReel(reelId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like reels");
    };
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("Reel not found") };
      case (?reel) {
        reel.likes.add(caller);
        reels.add(reelId, reel);
      };
    };
  };

  public shared ({ caller }) func unlikeReel(reelId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unlike reels");
    };
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("Reel not found") };
      case (?reel) {
        reel.likes.remove(caller);
        reels.add(reelId, reel);
      };
    };
  };

  public shared ({ caller }) func deleteReel(reelId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete reels");
    };
    switch (reels.get(reelId)) {
      case (null) { Runtime.trap("Reel not found") };
      case (?reel) {
        if (reel.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Not authorized to delete this reel");
        };
      };
    };
    reels.remove(reelId);
  };

  // Admin Login and Verification Functions
  public shared ({ caller }) func authenticateAdmin(username : Text, password : Text) : async Bool {
    let expectedUsername = "admin";
    let expectedPassword = "zinkians2026";
    let isValidCredentials = (username == expectedUsername) and (password == expectedPassword);

    if (not isValidCredentials) {
      return false;
    };

    if (adminRegistered) {
      // Admin already exists, just verify credentials
      return AccessControl.isAdmin(accessControlState, caller);
    };

    // First valid login - make this user the permanent admin
    adminRegistered := true;
    AccessControl.assignRole(accessControlState, caller, caller, #admin);
    true;
  };
};
