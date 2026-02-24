import { createRootRoute, createRoute, Outlet } from "@tanstack/react-router";
import MainLayout from "./components/layout/MainLayout";
import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import CommunitiesPage from "./pages/CommunitiesPage";
import CommunityDetailPage from "./pages/CommunityDetailPage";
import ProfilePage from "./pages/ProfilePage";
import PostDetailPage from "./pages/PostDetailPage";
import ReelsPage from "./pages/ReelsPage";
import MessagesPage from "./pages/MessagesPage";
import GroupsPage from "./pages/GroupsPage";
import AdminLoginPage from "./pages/AdminLoginPage";

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: MainLayout,
});

const indexRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/",
  component: HomePage,
});

const exploreRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/explore",
  component: ExplorePage,
});

const communitiesRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/communities",
  component: CommunitiesPage,
});

const communityDetailRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/communities/$communityId",
  component: CommunityDetailPage,
});

const profileRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/profile/$userId",
  component: ProfilePage,
});

const postDetailRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/post/$postId",
  component: PostDetailPage,
});

const reelsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/reels",
  component: ReelsPage,
});

const messagesRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/messages",
  component: MessagesPage,
});

const groupsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/groups",
  component: GroupsPage,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/admin-login",
  component: AdminLoginPage,
});

export const routeTree = rootRoute.addChildren([
  layoutRoute.addChildren([
    indexRoute,
    exploreRoute,
    communitiesRoute,
    communityDetailRoute,
    profileRoute,
    postDetailRoute,
    reelsRoute,
    messagesRoute,
    groupsRoute,
    adminLoginRoute,
  ]),
]);
