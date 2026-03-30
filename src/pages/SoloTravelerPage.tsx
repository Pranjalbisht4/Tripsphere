import { useState } from 'react';
import { MapPin, 
  Search,
  Calendar,
  Users,
  ArrowLeft,
  Compass,
  User,
  Send
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Trip } from '@/types';

export function SoloTravelerPage() {
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string } | null }) => state.currentUser);
  const sendJoinRequest = useAppStore((state: { sendJoinRequest: (tripId: string, message: string) => void }) => state.sendJoinRequest);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const createTrip = useAppStore((state: { createTrip: (trip: Omit<Trip, 'id' | 'members'>) => Trip }) => state.createTrip);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [newTrip, setNewTrip] = useState({
    name: '',
    destination: '',
    description: '',
    startDate: '',
    endDate: '',
    maxMembers: 4,
  });

  // Filter solo trips (excluding ones created by current user)
  const soloTrips = trips.filter((trip: Trip) => 
    trip.isSoloTrip && 
    trip.createdBy !== currentUser?.id &&
    (searchQuery === '' || 
     trip.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
     trip.name.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (dateFilter === '' || trip.startDate >= dateFilter)
  );

  const handleSendRequest = () => {
    if (selectedTrip) {
      sendJoinRequest(selectedTrip.id, requestMessage || 'I would like to join your trip!');
      setIsRequestDialogOpen(false);
      setRequestMessage('');
      setSelectedTrip(null);
    }
  };

  const handleCreateSoloTrip = () => {
    if (newTrip.name && newTrip.destination && newTrip.startDate && newTrip.endDate) {
      createTrip({
        ...newTrip,
        image: '/trip_mountain.jpg',
        status: 'upcoming',
        createdBy: currentUser?.id || '1',
        isSoloTrip: true,
      });
      setIsCreateDialogOpen(false);
      setNewTrip({
        name: '',
        destination: '',
        description: '',
        startDate: '',
        endDate: '',
        maxMembers: 4,
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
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
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-[#4C8BFF] to-purple-500 rounded-3xl p-8 lg:p-12 mb-10 text-white">
          <div className="max-w-2xl">
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">
              Traveling Solo? Find Your Crew.
            </h1>
            <p className="text-white/80 text-lg mb-6">
              Discover trips headed your way. Request to join, meet travelers with similar plans, and split costs without the guesswork.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-white text-[#4C8BFF] px-6 py-3 rounded-xl font-semibold hover:bg-white/90 transition-colors"
              >
                Create Solo Trip
              </button>
              <button 
                onClick={() => document.getElementById('discover-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors"
              >
                Explore Trips
              </button>
            </div>
          </div>
        </div>

        {/* Discover Section */}
        <div id="discover-section" className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#1A1D2B]">Discover Solo Trips</h2>
              <p className="text-[#6B7280] mt-1">
                Find travelers heading to your dream destination
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
                <input
                  type="text"
                  placeholder="Search destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] w-64"
                />
              </div>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF]"
              />
            </div>
          </div>

          {/* Trips Grid */}
          {soloTrips.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {soloTrips.map((trip: Trip) => (
                <div 
                  key={trip.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={trip.image} 
                      alt={trip.destination}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500 text-white">
                        Solo Trip
                      </span>
                    </div>
                    <div className="absolute bottom-4 right-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/90 text-[#1A1D2B]">
                        {trip.members.length} / {trip.maxMembers || 4} travelers
                      </span>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-[#1A1D2B] mb-1">{trip.name}</h3>
                    <p className="text-[#6B7280] text-sm mb-4 flex items-center gap-1">
                      <MapPin className="w-4 h-4" /> {trip.destination}
                    </p>
                    <p className="text-[#6B7280] text-sm mb-4 line-clamp-2">
                      {trip.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-[#6B7280] mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(trip.startDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {trip.members.length} joined
                      </span>
                    </div>
                    <button 
                      onClick={() => {
                        setSelectedTrip(trip);
                        setIsRequestDialogOpen(true);
                      }}
                      className="w-full bg-[#4C8BFF] text-white py-2.5 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Request to Join
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
              <div className="w-20 h-20 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-6">
                <User className="w-10 h-10 text-[#6B7280]" />
              </div>
              <h3 className="text-xl font-semibold text-[#1A1D2B] mb-2">No solo trips found</h3>
              <p className="text-[#6B7280] mb-6">
                {searchQuery ? 'Try adjusting your search criteria' : 'Be the first to create a solo trip!'}
              </p>
              <button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-[#4C8BFF] text-white px-6 py-3 rounded-xl font-medium"
              >
                Create Solo Trip
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Join Request Dialog */}
      <Dialog open={isRequestDialogOpen} onOpenChange={setIsRequestDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">
              Request to Join {selectedTrip?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div className="bg-[#F4F6FA] rounded-xl p-4">
              <p className="text-sm text-[#6B7280]">Destination</p>
              <p className="font-medium text-[#1A1D2B]">{selectedTrip?.destination}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">
                Message (optional)
              </label>
              <textarea
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                placeholder="Introduce yourself and why you'd like to join..."
                className="w-full px-3 py-2 rounded-lg border border-[#1A1D2B]/10 focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] min-h-[100px]"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsRequestDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleSendRequest} className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                Send Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Solo Trip Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">Create Solo Trip</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Trip Name</label>
              <Input
                value={newTrip.name}
                onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
                placeholder="e.g., Japan Adventure"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Destination</label>
              <Input
                value={newTrip.destination}
                onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                placeholder="e.g., Tokyo, Japan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Description</label>
              <textarea
                value={newTrip.description}
                onChange={(e) => setNewTrip({ ...newTrip, description: e.target.value })}
                placeholder="Describe your trip and what you're looking for..."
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
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Max Travelers</label>
              <Input
                type="number"
                min={2}
                max={10}
                value={newTrip.maxMembers}
                onChange={(e) => setNewTrip({ ...newTrip, maxMembers: parseInt(e.target.value) })}
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleCreateSoloTrip} className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                Create Trip
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
