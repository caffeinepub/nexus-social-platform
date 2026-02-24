import { Outlet } from "@tanstack/react-router";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../../hooks/useQueries";
import TopNav from "./TopNav";
import Sidebar from "./Sidebar";
import RightSidebar from "./RightSidebar";
import LoginPrompt from "../auth/LoginPrompt";
import ProfileSetupModal from "../auth/ProfileSetupModal";

export default function MainLayout() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const {
    data: userProfile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerUserProfile();

  const showProfileSetup =
    isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (!isAuthenticated) {
    return <LoginPrompt />;
  }

  return (
    <>
      <div className="min-h-screen bg-background">
        <TopNav />
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <aside className="hidden lg:block lg:col-span-3">
              <Sidebar />
            </aside>
            <main className="lg:col-span-6">
              <Outlet />
            </main>
            <aside className="hidden xl:block lg:col-span-3">
              <RightSidebar />
            </aside>
          </div>
        </div>
      </div>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}
