import { 
  LayoutDashboard, 
  MapPin, 
  User, 
  Wallet, 
  CheckSquare, 
  Vote, 
  LogOut,
  Plus,
  Search,
  Bell,
  Calendar,
  Users,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { useAppStore } from '@/store';
import { useState } from 'react';
import type { Trip, ActivityItem } from '@/types';

export function DashboardPage() {
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string; email: string; totalTrips: number; joinedGroups: number } | null }) => state.currentUser);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const expenses = useAppStore((state: { expenses: { id: string; tripId: string; description: string; amount: number; paidBy: string; paidByName: string; date: string; splitType: 'equal' | 'custom'; splits: { userId: string; userName: string; amount: number; paid: boolean }[] }[] }) => state.expenses);
  const activities = useAppStore((state: { activities: ActivityItem[] }) => state.activities);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const logout = useAppStore((state: { logout: () => Promise<void> }) => state.logout);
  const setSelectedTripId = useAppStore((state: { setSelectedTripId: (tripId: string | null) => void }) => state.setSelectedTripId);
  
  const [activeTab, setActiveTab] = useState('dashboard');

  const upcomingTrips = trips.filter((t: Trip) => t.status === 'upcoming').slice(0, 3);
  const totalTrips = trips.length;
  const pendingExpenses = expenses.filter((e: { splits: { userId: string; paid: boolean }[] }) => 
    e.splits.some((s: { userId: string; paid: boolean }) => !s.paid && s.userId === currentUser?.id)
  ).length;
  const joinedGroups = trips.filter((t: Trip) => 
    t.members.some((m: { id: string }) => m.id === currentUser?.id)
  ).length;

  const handleLogout = async () => {
    await logout();
    setCurrentPage('landing');
  };

  const handleTripClick = (tripId: string) => {
    setSelectedTripId(tripId);
    setCurrentPage('trip-detail');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTimeAgo = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    return `${days} days ago`;
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-trips', label: 'My Trips', icon: MapPin },
    { id: 'solo-traveler', label: 'Solo Traveler', icon: User },
    { id: 'expenses', label: 'Expenses', icon: Wallet },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
    { id: 'voting', label: 'Voting', icon: Vote },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id);
    setCurrentPage(id);
  };

  return (
    <div className="flex min-h-screen bg-[#F4F6FA]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#1A1D2B]/5 fixed h-full z-10 hidden lg:block">
        <div className="p-6">
          <div 
            className="flex items-center gap-2 cursor-pointer mb-10"
            onClick={() => setCurrentPage('dashboard')}
          >
            <div className="w-10 h-10 bg-[#4C8BFF] rounded-xl flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#1A1D2B]">TripSphere</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id
                    ? 'bg-[#4C8BFF] text-white'
                    : 'text-[#6B7280] hover:bg-[#F4F6FA] hover:text-[#1A1D2B]'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-[#1A1D2B]/5">
          <button 
            onClick={() => setCurrentPage('profile')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#6B7280] hover:bg-[#F4F6FA] hover:text-[#1A1D2B] transition-all mb-2"
          >
            <div className="w-8 h-8 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-[#4C8BFF]" />
            </div>
            <span className="font-medium">{currentUser?.name || 'Profile'}</span>
          </button>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#6B7280] hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#1A1D2B]/5 z-50 px-4 py-2">
        <div className="flex justify-around">
          {navItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
                activeTab === item.id ? 'text-[#4C8BFF]' : 'text-[#6B7280]'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-6 lg:p-10 pb-24 lg:pb-10">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1D2B]">
              Welcome back, {currentUser?.name?.split(' ')[0]}! 👋
            </h1>
            <p className="text-[#6B7280] mt-1">
              Here's what's happening with your trips
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm hover:shadow-md transition-shadow">
              <Search className="w-5 h-5 text-[#6B7280]" />
            </button>
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm hover:shadow-md transition-shadow relative">
              <Bell className="w-5 h-5 text-[#6B7280]" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <button 
              onClick={() => setCurrentPage('my-trips')}
              className="hidden sm:flex items-center gap-2 bg-[#4C8BFF] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create Trip
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-[#4C8BFF]" />
              </div>
              <span className="text-green-500 text-sm font-medium flex items-center gap-1">
                <TrendingUp className="w-4 h-4" /> +2
              </span>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Total Trips</p>
            <p className="text-3xl font-bold text-[#1A1D2B]">{totalTrips}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-500" />
              </div>
              <span className="text-green-500 text-sm font-medium">Upcoming</span>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Upcoming Trips</p>
            <p className="text-3xl font-bold text-[#1A1D2B]">{upcomingTrips.length}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                <Wallet className="w-6 h-6 text-amber-500" />
              </div>
              <span className="text-amber-500 text-sm font-medium">Pending</span>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Pending Expenses</p>
            <p className="text-3xl font-bold text-[#1A1D2B]">{pendingExpenses}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-500" />
              </div>
              <span className="text-purple-500 text-sm font-medium">Active</span>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Joined Groups</p>
            <p className="text-3xl font-bold text-[#1A1D2B]">{joinedGroups}</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Trips */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#1A1D2B]">Upcoming Trips</h2>
                <button 
                  onClick={() => setCurrentPage('my-trips')}
                  className="text-[#4C8BFF] font-medium flex items-center gap-1 hover:gap-2 transition-all"
                >
                  View all <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {upcomingTrips.length > 0 ? (
                  upcomingTrips.map((trip: Trip) => (
                    <div 
                      key={trip.id}
                      onClick={() => handleTripClick(trip.id)}
                      className="flex items-center gap-4 p-4 rounded-xl border border-[#1A1D2B]/5 hover:border-[#4C8BFF]/30 hover:bg-[#F4F6FA] transition-all cursor-pointer"
                    >
                      <img 
                        src={trip.image} 
                        alt={trip.destination}
                        className="w-20 h-20 rounded-xl object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-[#1A1D2B]">{trip.name}</h3>
                        <p className="text-[#6B7280] text-sm">{trip.destination}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-[#6B7280]">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(trip.startDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {trip.members.length} members
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#6B7280]" />
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                      <MapPin className="w-8 h-8 text-[#6B7280]" />
                    </div>
                    <p className="text-[#6B7280]">No upcoming trips</p>
                    <button 
                      onClick={() => setCurrentPage('my-trips')}
                      className="text-[#4C8BFF] font-medium mt-2"
                    >
                      Create your first trip
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#1A1D2B] mb-6">Recent Activity</h2>
              <div className="space-y-4">
                {activities.slice(0, 5).map((activity: ActivityItem) => (
                  <div key={activity.id} className="flex gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      activity.type === 'expense' ? 'bg-amber-50' :
                      activity.type === 'checklist' ? 'bg-green-50' :
                      activity.type === 'vote' ? 'bg-purple-50' :
                      'bg-[#4C8BFF]/10'
                    }`}>
                      {activity.type === 'expense' && <Wallet className="w-5 h-5 text-amber-500" />}
                      {activity.type === 'checklist' && <CheckSquare className="w-5 h-5 text-green-500" />}
                      {activity.type === 'vote' && <Vote className="w-5 h-5 text-purple-500" />}
                      {activity.type === 'trip' && <MapPin className="w-5 h-5 text-[#4C8BFF]" />}
                      {activity.type === 'member' && <Users className="w-5 h-5 text-[#4C8BFF]" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1A1D2B]">{activity.title}</p>
                      <p className="text-xs text-[#6B7280] mt-0.5">{activity.description}</p>
                      <p className="text-xs text-[#6B7280]/70 mt-1">{formatTimeAgo(activity.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl p-6 shadow-sm mt-6">
              <h2 className="text-xl font-bold text-[#1A1D2B] mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button 
                  onClick={() => setCurrentPage('my-trips')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#1A1D2B]/5 hover:border-[#4C8BFF]/30 hover:bg-[#F4F6FA] transition-all"
                >
                  <div className="w-10 h-10 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                    <Plus className="w-5 h-5 text-[#4C8BFF]" />
                  </div>
                  <span className="font-medium text-[#1A1D2B]">Create New Trip</span>
                </button>
                <button 
                  onClick={() => setCurrentPage('solo-traveler')}
                  className="w-full flex items-center gap-3 p-3 rounded-xl border border-[#1A1D2B]/5 hover:border-[#4C8BFF]/30 hover:bg-[#F4F6FA] transition-all"
                >
                  <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                    <Search className="w-5 h-5 text-purple-500" />
                  </div>
                  <span className="font-medium text-[#1A1D2B]">Explore Solo Trips</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
