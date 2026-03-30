import { useState } from 'react';
import { ArrowLeft,
  Compass,
  User,
  Mail,
  MapPin,
  Wallet,
  Users,
  Camera,
  Edit2,
  Save,
  LogOut
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Trip, Expense } from '@/types';

export function ProfilePage() {
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string; email: string; totalTrips: number; joinedGroups: number } | null }) => state.currentUser);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const expenses = useAppStore((state: { expenses: Expense[] }) => state.expenses);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const logout = useAppStore((state: { logout: () => void }) => state.logout);
  const setSelectedTripId = useAppStore((state: { setSelectedTripId: (tripId: string | null) => void }) => state.setSelectedTripId);

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(currentUser?.name || '');
  const [editedEmail, setEditedEmail] = useState(currentUser?.email || '');

  // Calculate stats
  const totalTrips = trips.filter((t: Trip) => 
    t.members.some((m: { id: string }) => m.id === currentUser?.id)
  ).length;

  const createdTrips = trips.filter((t: Trip) => t.createdBy === currentUser?.id).length;
  
  const totalExpenses = expenses.filter((e: Expense) => e.paidBy === currentUser?.id)
    .reduce((sum: number, e: Expense) => sum + e.amount, 0);

  const joinedGroups = trips.filter((t: Trip) => 
    t.members.some((m: { id: string; role: string }) => m.id === currentUser?.id && m.role === 'member')
  ).length;

  const handleSave = () => {
    // In a real app, this would update the user profile
    setIsEditing(false);
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('landing');
  };

  const handleTripClick = (tripId: string) => {
    setSelectedTripId(tripId);
    setCurrentPage('trip-detail');
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      {/* Header */}
      <header className="bg-white border-b border-[#1A1D2B]/5 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setCurrentPage('dashboard')}
                className="w-10 h-10 rounded-xl bg-[#F4F6FA] flex items-center justify-center hover:bg-[#E7EBF4] transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-[#1A1D2B]" />
              </button>
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setCurrentPage('dashboard')}
              >
                <div className="w-10 h-10 bg-[#4C8BFF] rounded-xl flex items-center justify-center">
                  <Compass className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-[#1A1D2B]">TripSphere</span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-8 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-[#4C8BFF]" />
              </div>
              <button className="absolute bottom-0 right-0 w-8 h-8 bg-[#4C8BFF] rounded-full flex items-center justify-center text-white hover:bg-[#3A7AEE] transition-colors">
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 text-center md:text-left">
              {isEditing ? (
                <div className="space-y-3">
                  <Input
                    value={editedName}
                    onChange={(e) => setEditedName(e.target.value)}
                    placeholder="Your name"
                    className="max-w-xs"
                  />
                  <Input
                    value={editedEmail}
                    onChange={(e) => setEditedEmail(e.target.value)}
                    placeholder="Your email"
                    className="max-w-xs"
                  />
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-[#1A1D2B]">{currentUser?.name}</h1>
                  <p className="text-[#6B7280] flex items-center justify-center md:justify-start gap-2 mt-1">
                    <Mail className="w-4 h-4" /> {currentUser?.email}
                  </p>
                </>
              )}
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave} className="bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                    <Save className="w-4 h-4 mr-2" /> Save
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  <Edit2 className="w-4 h-4 mr-2" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#4C8BFF]" />
              </div>
              <span className="text-[#6B7280] text-sm">Total Trips</span>
            </div>
            <p className="text-3xl font-bold text-[#1A1D2B]">{totalTrips}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <MapPin className="w-5 h-5 text-green-500" />
              </div>
              <span className="text-[#6B7280] text-sm">Created</span>
            </div>
            <p className="text-3xl font-bold text-[#1A1D2B]">{createdTrips}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-500" />
              </div>
              <span className="text-[#6B7280] text-sm">Joined Groups</span>
            </div>
            <p className="text-3xl font-bold text-[#1A1D2B]">{joinedGroups}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-amber-500" />
              </div>
              <span className="text-[#6B7280] text-sm">Total Spent</span>
            </div>
            <p className="text-3xl font-bold text-[#1A1D2B]">${totalExpenses.toFixed(0)}</p>
          </div>
        </div>

        {/* Account Settings */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-lg font-bold text-[#1A1D2B] mb-4">Account Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-[#F4F6FA] rounded-xl">
              <div>
                <p className="font-medium text-[#1A1D2B]">Email Notifications</p>
                <p className="text-sm text-[#6B7280]">Receive updates about your trips</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4C8BFF]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#F4F6FA] rounded-xl">
              <div>
                <p className="font-medium text-[#1A1D2B]">Trip Reminders</p>
                <p className="text-sm text-[#6B7280]">Get reminded about upcoming trips</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4C8BFF]"></div>
              </label>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#F4F6FA] rounded-xl">
              <div>
                <p className="font-medium text-[#1A1D2B]">Expense Alerts</p>
                <p className="text-sm text-[#6B7280]">Notify when new expenses are added</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4C8BFF]"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#1A1D2B] mb-4">Recent Trips</h2>
          {trips.filter((t: Trip) => t.members.some((m: { id: string }) => m.id === currentUser?.id)).length > 0 ? (
            <div className="space-y-3">
              {trips
                .filter((t: Trip) => t.members.some((m: { id: string }) => m.id === currentUser?.id))
                .slice(0, 3)
                .map((trip: Trip) => (
                  <div 
                    key={trip.id} 
                    className="flex items-center gap-4 p-4 bg-[#F4F6FA] rounded-xl cursor-pointer hover:bg-[#E7EBF4] transition-colors"
                    onClick={() => handleTripClick(trip.id)}
                  >
                    <img 
                      src={trip.image} 
                      alt={trip.destination}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-[#1A1D2B]">{trip.name}</p>
                      <p className="text-sm text-[#6B7280]">{trip.destination}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      trip.status === 'upcoming' ? 'bg-green-100 text-green-600' :
                      trip.status === 'ongoing' ? 'bg-[#4C8BFF]/10 text-[#4C8BFF]' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {trip.status}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-[#6B7280] text-center py-8">No trips yet. Start planning your first adventure!</p>
          )}
        </div>
      </main>
    </div>
  );
}
