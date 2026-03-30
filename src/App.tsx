import { useEffect } from 'react';
import { Compass } from 'lucide-react';
import { useAppStore } from '@/store';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { SignupPage } from '@/pages/SignupPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { MyTripsPage } from '@/pages/MyTripsPage';
import { TripDetailPage } from '@/pages/TripDetailPage';
import { SoloTravelerPage } from '@/pages/SoloTravelerPage';
import { ExpensesPage } from '@/pages/ExpensesPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { ChecklistPage } from '@/pages/ChecklistPage';
import { VotingPage } from '@/pages/VotingPage';

const PROTECTED_PAGES = ['dashboard', 'my-trips', 'trip-detail', 'solo-traveler', 'expenses', 'profile', 'checklist', 'voting'];

function AuthLoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F6FA] dark:bg-[#0f172a]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 bg-[#4C8BFF] rounded-2xl flex items-center justify-center shadow-lg animate-pulse">
          <Compass className="w-8 h-8 text-white" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#4C8BFF] animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-[#4C8BFF] animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-[#4C8BFF] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
        <p className="text-[#6B7280] dark:text-gray-400 text-sm font-medium">Verifying your session...</p>
      </div>
    </div>
  );
}

function App() {
  const currentPage = useAppStore((state: { currentPage: string }) => state.currentPage);
  const isAuthenticated = useAppStore((state: { isAuthenticated: boolean }) => state.isAuthenticated);
  const authLoading = useAppStore((state: { authLoading: boolean }) => state.authLoading);
  const initializeAuth = useAppStore((state: { initializeAuth: () => void }) => state.initializeAuth);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Block ALL rendering until Supabase has confirmed (or denied) the session.
  // This prevents the dashboard from flashing on screen before auth is validated.
  if (authLoading) {
    return <AuthLoadingScreen />;
  }

  const renderPage = () => {
    // Guard: if not authenticated and trying to access a protected page, redirect to login
    if (!isAuthenticated && PROTECTED_PAGES.includes(currentPage)) {
      return <LoginPage />;
    }

    // Guard: if authenticated and trying to access a public auth page, redirect to dashboard
    if (isAuthenticated && ['login', 'signup'].includes(currentPage)) {
      return <DashboardPage />;
    }

    switch (currentPage) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignupPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'my-trips':
        return <MyTripsPage />;
      case 'trip-detail':
        return <TripDetailPage />;
      case 'solo-traveler':
        return <SoloTravelerPage />;
      case 'expenses':
        return <ExpensesPage />;
      case 'profile':
        return <ProfilePage />;
      case 'checklist':
        return <ChecklistPage />;
      case 'voting':
        return <VotingPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#0f172a]">
      {renderPage()}
    </div>
  );
}

export default App;
