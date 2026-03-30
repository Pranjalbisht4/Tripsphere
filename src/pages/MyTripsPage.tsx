import { useState } from 'react';
import { MapPin, 
  Search,
  Calendar,
  Users,
  ArrowLeft,
  Compass,
  Plus
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Trip } from '@/types';

export function MyTripsPage() {
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const createTrip = useAppStore((state: { createTrip: (trip: Omit<Trip, 'id' | 'members'>) => Trip }) => state.createTrip);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const setSelectedTripId = useAppStore((state: { setSelectedTripId: (tripId: string | null) => void }) => state.setSelectedTripId);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTrip, setNewTrip] = useState({
    name: '',
    destination: '',
    description: '',
    startDate: '',
    endDate: '',
    isSoloTrip: false,
  });

  const filteredTrips = trips.filter((trip: Trip) => {
    const matchesSearch = trip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         trip.destination.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || trip.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleTripClick = (tripId: string) => {
    setSelectedTripId(tripId);
    setCurrentPage('trip-detail');
  };

  const handleCreateTrip = () => {
    if (newTrip.name && newTrip.destination && newTrip.startDate && newTrip.endDate) {
      createTrip({
        ...newTrip,
        image: '/trip_beach.jpg',
        status: 'upcoming',
        createdBy: '1',
      });
      setIsCreateDialogOpen(false);
      setNewTrip({
        name: '',
        destination: '',
        description: '',
        startDate: '',
        endDate: '',
        isSoloTrip: false,
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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
              onClick={() => setIsCreateDialogOpen(true)}
              className="flex items-center gap-2 bg-[#4C8BFF] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Create Trip</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1D2B]">My Trips</h1>
            <p className="text-[#6B7280] mt-1">
              Manage and organize all your travel plans
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
              <input
                type="text"
                placeholder="Search trips..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] w-64"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF]"
            >
              <option value="all">All Trips</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Trips Grid */}
        {filteredTrips.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip: Trip) => (
              <div 
                key={trip.id}
                onClick={() => handleTripClick(trip.id)}
                className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={trip.image} 
                    alt={trip.destination}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      trip.status === 'upcoming' ? 'bg-green-500 text-white' :
                      trip.status === 'ongoing' ? 'bg-[#4C8BFF] text-white' :
                      'bg-gray-500 text-white'
                    }`}>
                      {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
                    </span>
                  </div>
                  {trip.isSoloTrip && (
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500 text-white">
                        Solo
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-[#1A1D2B] mb-1">{trip.name}</h3>
                  <p className="text-[#6B7280] text-sm mb-4 flex items-center gap-1">
                    <MapPin className="w-4 h-4" /> {trip.destination}
                  </p>
                  <div className="flex items-center justify-between text-sm text-[#6B7280]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {trip.members.length}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-10 h-10 text-[#6B7280]" />
            </div>
            <h3 className="text-xl font-semibold text-[#1A1D2B] mb-2">No trips found</h3>
            <p className="text-[#6B7280] mb-6">
              {searchQuery ? 'Try adjusting your search' : 'Start planning your first adventure'}
            </p>
            {!searchQuery && (
              <button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-[#4C8BFF] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
              >
                Create Your First Trip
              </button>
            )}
          </div>
        )}
      </main>

      {/* Create Trip Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">Create New Trip</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Trip Name</label>
              <Input
                value={newTrip.name}
                onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                placeholder="e.g., Summer in Bali"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Destination</label>
              <Input
                value={newTrip.destination}
                onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                placeholder="e.g., Bali, Indonesia"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Description</label>
              <textarea
                value={newTrip.description}
                onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
                placeholder="Brief description of your trip..."
                className="w-full px-3 py-2 rounded-lg border border-[#1A1D2B]/10 focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] min-h-[80px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Start Date</label>
                <Input
                  type="date"
                  value={newTrip.startDate}
                  onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1A1D2B] mb-2">End Date</label>
                <Input
                  type="date"
                  value={newTrip.endDate}
                  onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
                />
              </div>
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newTrip.isSoloTrip}
                onChange={(e) => setNewTrip({ ...newTrip, isSoloTrip: e.target.checked })}
                className="w-4 h-4 rounded border-[#1A1D2B]/20 text-[#4C8BFF] focus:ring-[#4C8BFF]"
              />
              <span className="text-sm text-[#1A1D2B]">This is a solo trip (others can request to join)</span>
            </label>
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleCreateTrip}
                className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]"
              >
                Create Trip
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
