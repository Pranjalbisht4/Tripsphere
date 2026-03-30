import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/lib/supabase';
import type { 
  User, 
  Trip, 
  Expense, 
  ChecklistItem, 
  Poll, 
  ItineraryDay, 
  ActivityItem,
  JoinRequest 
} from '@/types';

interface AppStore {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  authLoading: boolean;
  _authInitialized: boolean;
  login: (email: string, password: string) => Promise<{success: boolean; error?: string}>;
  signup: (name: string, email: string, password: string) => Promise<{success: boolean; error?: string}>;
  signInWithGoogle: () => Promise<{success: boolean; error?: string}>;
  logout: () => Promise<void>;
  initializeAuth: () => void;
  
  // Navigation
  currentPage: string;
  selectedTripId: string | null;
  setCurrentPage: (page: string) => void;
  setSelectedTripId: (tripId: string | null) => void;
  
  // Data
  trips: Trip[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  polls: Poll[];
  itineraryDays: ItineraryDay[];
  activities: ActivityItem[];
  joinRequests: JoinRequest[];
  
  // Actions
  createTrip: (trip: Omit<Trip, 'id' | 'members'>) => Trip;
  joinTrip: (tripId: string) => boolean;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  addChecklistItem: (item: Omit<ChecklistItem, 'id' | 'createdAt'>) => void;
  toggleChecklistItem: (itemId: string) => void;
  createPoll: (poll: Omit<Poll, 'id' | 'createdAt' | 'isActive'>) => void;
  voteOnPoll: (pollId: string, optionId: string) => void;
  lockPoll: (pollId: string, optionId: string) => void;
  addItineraryDay: (day: Omit<ItineraryDay, 'id'>) => void;
  sendJoinRequest: (tripId: string, message: string) => void;
  respondToJoinRequest: (requestId: string, status: 'approved' | 'rejected') => void;
}

// Sample data
const sampleTrips: Trip[] = [
  {
    id: '1',
    name: 'Bali Adventure',
    destination: 'Bali, Indonesia',
    description: 'Exploring the beautiful beaches, temples, and culture of Bali with friends.',
    startDate: '2024-06-15',
    endDate: '2024-06-22',
    members: [
      { id: '1', name: 'Alex Johnson', role: 'admin' },
      { id: '2', name: 'Sarah Miller', role: 'member' },
      { id: '3', name: 'Mike Chen', role: 'member' },
    ],
    status: 'upcoming',
    image: '/trip_beach.jpg',
    createdBy: '1',
    isSoloTrip: false,
  },
  {
    id: '2',
    name: 'European Escape',
    destination: 'Paris, France',
    description: 'A week exploring Paris, Rome, and Barcelona.',
    startDate: '2024-07-10',
    endDate: '2024-07-17',
    members: [
      { id: '1', name: 'Alex Johnson', role: 'admin' },
      { id: '4', name: 'Emma Davis', role: 'member' },
    ],
    status: 'upcoming',
    image: '/trip_europe.jpg',
    createdBy: '1',
    isSoloTrip: false,
  },
  {
    id: '3',
    name: 'Mountain Hiking',
    destination: 'Swiss Alps',
    description: 'Solo trip looking for hiking buddies!',
    startDate: '2024-08-05',
    endDate: '2024-08-12',
    members: [
      { id: '5', name: 'Jordan Lee', role: 'admin' },
    ],
    status: 'upcoming',
    image: '/trip_mountain.jpg',
    createdBy: '5',
    isSoloTrip: true,
    maxMembers: 4,
  },
];

const sampleExpenses: Expense[] = [
  {
    id: '1',
    tripId: '1',
    description: 'Hotel Booking - 3 nights',
    amount: 450,
    paidBy: '1',
    paidByName: 'Alex Johnson',
    date: '2024-05-20',
    splitType: 'equal',
    splits: [
      { userId: '1', userName: 'Alex Johnson', amount: 150, paid: true },
      { userId: '2', userName: 'Sarah Miller', amount: 150, paid: false },
      { userId: '3', userName: 'Mike Chen', amount: 150, paid: false },
    ],
  },
  {
    id: '2',
    tripId: '1',
    description: 'Flight Tickets',
    amount: 900,
    paidBy: '2',
    paidByName: 'Sarah Miller',
    date: '2024-05-15',
    splitType: 'equal',
    splits: [
      { userId: '1', userName: 'Alex Johnson', amount: 300, paid: false },
      { userId: '2', userName: 'Sarah Miller', amount: 300, paid: true },
      { userId: '3', userName: 'Mike Chen', amount: 300, paid: false },
    ],
  },
];

const sampleChecklist: ChecklistItem[] = [
  { id: '1', tripId: '1', text: 'Book flights', completed: true, assignedTo: '2', assignedToName: 'Sarah Miller', createdAt: '2024-05-01' },
  { id: '2', tripId: '1', text: 'Reserve hotel', completed: true, assignedTo: '1', assignedToName: 'Alex Johnson', createdAt: '2024-05-02' },
  { id: '3', tripId: '1', text: 'Get travel insurance', completed: false, assignedTo: '3', assignedToName: 'Mike Chen', createdAt: '2024-05-03' },
  { id: '4', tripId: '1', text: 'Plan daily activities', completed: false, createdAt: '2024-05-04' },
];

const samplePolls: Poll[] = [
  {
    id: '1',
    tripId: '1',
    question: 'Which area should we stay in?',
    options: [
      { id: '1', text: 'Ubud - Cultural center', votes: ['1', '2'], voterNames: ['Alex Johnson', 'Sarah Miller'] },
      { id: '2', text: 'Seminyak - Beach vibes', votes: ['3'], voterNames: ['Mike Chen'] },
      { id: '3', text: 'Canggu - Surf town', votes: [], voterNames: [] },
    ],
    createdBy: '1',
    createdAt: '2024-05-10',
    isActive: true,
  },
];

const sampleActivities: ActivityItem[] = [
  { id: '1', type: 'expense', title: 'New expense added', description: 'Alex added "Hotel Booking - 3 nights" for $450', timestamp: '2024-05-20T10:30:00', tripId: '1', tripName: 'Bali Adventure' },
  { id: '2', type: 'checklist', title: 'Checklist updated', description: 'Sarah completed "Book flights"', timestamp: '2024-05-18T14:20:00', tripId: '1', tripName: 'Bali Adventure' },
  { id: '3', type: 'vote', title: 'New poll created', description: 'Alex created a poll: "Which area should we stay in?"', timestamp: '2024-05-10T09:00:00', tripId: '1', tripName: 'Bali Adventure' },
];

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Auth
      currentUser: null,
      isAuthenticated: false,
      authLoading: true,
      _authInitialized: false,
      
      login: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          return { success: false, error: error.message };
        }
        
        const { data: profile } = await supabase.from('users').select('*').eq('id', data.user.id).single();
        
        set({
          currentUser: {
            id: data.user.id,
            name: profile?.name || data.user.user_metadata?.name || 'User',
            email: data.user.email || email,
            totalTrips: profile?.total_trips || 0,
            joinedGroups: profile?.joined_groups || 0,
          },
          isAuthenticated: true,
        });
        return { success: true };
      },
      
      signup: async (name: string, email: string, password: string) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name }
          }
        });
        if (error) {
          return { success: false, error: error.message };
        }
        
        if (data.session) {
          set({
            currentUser: {
              id: data.user!.id,
              name: name,
              email: email,
              totalTrips: 0,
              joinedGroups: 0,
            },
            isAuthenticated: true,
          });
        }
        return { success: true };
      },
      
      signInWithGoogle: async () => {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}`
          }
        });
        if (error) {
          return { success: false, error: error.message };
        }
        return { success: true };
      },
      
      logout: async () => {
        await supabase.auth.signOut();
        set({
          currentUser: null,
          isAuthenticated: false,
          currentPage: 'landing',
          selectedTripId: null,
        });
      },

      initializeAuth: () => {
        if (get()._authInitialized) return;
        set({ _authInitialized: true });

        // Fallback timeout to unblock UI if network hangs
        const timeoutId = setTimeout(() => {
          if (get().authLoading) {
            console.warn('Auth verification timed out');
            set({ authLoading: false, isAuthenticated: false, currentPage: 'landing' });
          }
        }, 3000);

        // First, check for an existing session immediately
        supabase.auth.getSession().then(({ data: { session }, error }) => {
          clearTimeout(timeoutId);
          if (error) {
            console.error('Session error:', error.message);
            set({ isAuthenticated: false, authLoading: false, currentPage: 'landing' });
            return;
          }

          if (session) {
            // Instantly unblock UI using Session user data
            set({
              currentUser: {
                id: session.user.id,
                name: session.user.user_metadata?.name || 'User',
                email: session.user.email || '',
                totalTrips: 0,
                joinedGroups: 0,
              },
              isAuthenticated: true,
              authLoading: false,
              // Only go to dashboard if currently on a public/auth page
              ...(['landing', 'login', 'signup'].includes(get().currentPage) && { currentPage: 'dashboard' }),
            });

            // Fetch extra profile data in background
            supabase.from('users').select('*').eq('id', session.user.id).single()
              .then(({ data: profile, error: profileErr }) => {
                if (!profileErr && profile) {
                  set((state) => ({
                    currentUser: state.currentUser ? {
                      ...state.currentUser,
                      name: profile.name || state.currentUser.name,
                      totalTrips: profile.total_trips || 0,
                      joinedGroups: profile.joined_groups || 0,
                    } : state.currentUser
                  }));
                }
              });
          } else {
            // No valid session
            set({
              currentUser: null,
              isAuthenticated: false,
              authLoading: false,
              currentPage: 'landing',
            });
          }
        }).catch(() => {
          clearTimeout(timeoutId);
          set({ isAuthenticated: false, authLoading: false, currentPage: 'landing' });
        });

        // Then, subscribe to future auth changes (login, logout, token refresh)
        supabase.auth.onAuthStateChange((event, session) => {
          if (event === 'INITIAL_SESSION') return;

          if (session) {
            set({
              currentUser: {
                id: session.user.id,
                name: session.user.user_metadata?.name || 'User',
                email: session.user.email || '',
                totalTrips: 0,
                joinedGroups: 0,
              },
              isAuthenticated: true,
              authLoading: false,
            });

            // Fetch extra profile data in background
            supabase.from('users').select('*').eq('id', session.user.id).single()
              .then(({ data: profile, error: profileErr }) => {
                if (!profileErr && profile) {
                  set((state) => ({
                    currentUser: state.currentUser ? {
                      ...state.currentUser,
                      name: profile.name || state.currentUser.name,
                      totalTrips: profile.total_trips || 0,
                      joinedGroups: profile.joined_groups || 0,
                    } : state.currentUser
                  }));
                }
              });
          } else {
            // Session ended
            set({
              currentUser: null,
              isAuthenticated: false,
              authLoading: false,
              currentPage: 'landing',
            });
          }
        });
      },
      
      // Navigation — always start at landing; auth check will redirect if session exists
      currentPage: 'landing',
      selectedTripId: null,
      
      setCurrentPage: (page: string) => set({ currentPage: page }),
      setSelectedTripId: (tripId: string | null) => set({ selectedTripId: tripId }),
      
      // Data
      trips: sampleTrips,
      expenses: sampleExpenses,
      checklistItems: sampleChecklist,
      polls: samplePolls,
      itineraryDays: [],
      activities: sampleActivities,
      joinRequests: [],
      
      // Actions
      createTrip: (tripData: Omit<Trip, 'id' | 'members'>) => {
        const newTrip: Trip = {
          ...tripData,
          id: Date.now().toString(),
          members: [{ 
            id: get().currentUser?.id || '1', 
            name: get().currentUser?.name || 'You', 
            role: 'admin' 
          }],
        };
        set((state: { trips: Trip[] }) => ({ trips: [...state.trips, newTrip] }));
        return newTrip;
      },
      
      joinTrip: (tripId: string) => {
        const trip = get().trips.find((t: Trip) => t.id === tripId);
        if (!trip) return false;
        
        const currentUser = get().currentUser;
        if (!currentUser) return false;
        
        if (trip.isSoloTrip) {
          // Send join request for solo trips
          get().sendJoinRequest(tripId, 'I would like to join your trip!');
          return true;
        }
        
        // Direct join for regular trips
        set((state: { trips: Trip[] }) => ({
          trips: state.trips.map((t: Trip) => 
            t.id === tripId 
              ? { ...t, members: [...t.members, { id: currentUser.id, name: currentUser.name, role: 'member' }] }
              : t
          ),
        }));
        return true;
      },
      
      addExpense: (expenseData: Omit<Expense, 'id'>) => {
        const newExpense: Expense = {
          ...expenseData,
          id: Date.now().toString(),
        };
        set((state: { expenses: Expense[] }) => ({ expenses: [...state.expenses, newExpense] }));
      },
      
      addChecklistItem: (itemData: Omit<ChecklistItem, 'id' | 'createdAt'>) => {
        const newItem: ChecklistItem = {
          ...itemData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        };
        set((state: { checklistItems: ChecklistItem[] }) => ({ checklistItems: [...state.checklistItems, newItem] }));
      },
      
      toggleChecklistItem: (itemId: string) => {
        set((state: { checklistItems: ChecklistItem[] }) => ({
          checklistItems: state.checklistItems.map((item: ChecklistItem) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
          ),
        }));
      },
      
      createPoll: (pollData: Omit<Poll, 'id' | 'createdAt' | 'isActive'>) => {
        const newPoll: Poll = {
          ...pollData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          isActive: true,
        };
        set((state: { polls: Poll[] }) => ({ polls: [...state.polls, newPoll] }));
      },
      
      voteOnPoll: (pollId: string, optionId: string) => {
        const currentUser = get().currentUser;
        if (!currentUser) return;
        
        set((state: { polls: Poll[] }) => ({
          polls: state.polls.map((poll: Poll) => {
            if (poll.id !== pollId) return poll;
            return {
              ...poll,
              options: poll.options.map((opt: { id: string; text: string; votes: string[]; voterNames: string[] }) => {
                if (opt.id === optionId) {
                  return {
                    ...opt,
                    votes: [...opt.votes, currentUser.id],
                    voterNames: [...opt.voterNames, currentUser.name],
                  };
                }
                // Remove vote from other options
                return {
                  ...opt,
                  votes: opt.votes.filter((id: string) => id !== currentUser.id),
                  voterNames: opt.voterNames.filter((name: string) => name !== currentUser.name),
                };
              }),
            };
          }),
        }));
      },
      
      lockPoll: (pollId: string, optionId: string) => {
        set((state: { polls: Poll[] }) => ({
          polls: state.polls.map((poll: Poll) =>
            poll.id === pollId 
              ? { ...poll, isActive: false, lockedOptionId: optionId }
              : poll
          ),
        }));
      },
      
      addItineraryDay: (dayData: Omit<ItineraryDay, 'id'>) => {
        const newDay: ItineraryDay = {
          ...dayData,
          id: Date.now().toString(),
        };
        set((state: { itineraryDays: ItineraryDay[] }) => ({ itineraryDays: [...state.itineraryDays, newDay] }));
      },
      
      sendJoinRequest: (tripId: string, message: string) => {
        const currentUser = get().currentUser;
        if (!currentUser) return;
        
        const newRequest: JoinRequest = {
          id: Date.now().toString(),
          tripId,
          userId: currentUser.id,
          userName: currentUser.name,
          message,
          status: 'pending',
          createdAt: new Date().toISOString(),
        };
        set((state: { joinRequests: JoinRequest[] }) => ({ joinRequests: [...state.joinRequests, newRequest] }));
      },
      
      respondToJoinRequest: (requestId: string, status: 'approved' | 'rejected') => {
        const request = get().joinRequests.find((r: JoinRequest) => r.id === requestId);
        if (!request) return;
        
        set((state: { joinRequests: JoinRequest[] }) => ({
          joinRequests: state.joinRequests.map((r: JoinRequest) =>
            r.id === requestId ? { ...r, status } : r
          ),
        }));
        
        if (status === 'approved') {
          // Add member to trip
          set((state: { trips: Trip[] }) => ({
            trips: state.trips.map((t: Trip) =>
              t.id === request.tripId
                ? { ...t, members: [...t.members, { id: request.userId, name: request.userName, role: 'member' }] }
                : t
            ),
          }));
        }
      },
    }),
    {
      name: 'tripsphere-data-v2', // v2: auth state is no longer persisted
      // Exclude volatile auth & navigation state from persistence.
      // isAuthenticated and currentPage must always be re-derived from
      // the live Supabase session on each app load — never trusted from cache.
      partialize: (state) => ({
        trips: state.trips,
        expenses: state.expenses,
        checklistItems: state.checklistItems,
        polls: state.polls,
        itineraryDays: state.itineraryDays,
        activities: state.activities,
        joinRequests: state.joinRequests,
      }),
    }
  )
);
