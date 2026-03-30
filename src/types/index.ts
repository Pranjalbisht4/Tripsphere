// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  totalTrips: number;
  joinedGroups: number;
}

// Trip Types
export interface Trip {
  id: string;
  name: string;
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  members: TripMember[];
  status: 'upcoming' | 'ongoing' | 'completed';
  image: string;
  createdBy: string;
  isSoloTrip: boolean;
  maxMembers?: number;
}

export interface TripMember {
  id: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'member';
}

// Expense Types
export interface Expense {
  id: string;
  tripId: string;
  description: string;
  amount: number;
  paidBy: string;
  paidByName: string;
  date: string;
  splitType: 'equal' | 'custom';
  splits: ExpenseSplit[];
}

export interface ExpenseSplit {
  userId: string;
  userName: string;
  amount: number;
  paid: boolean;
}

// Checklist Types
export interface ChecklistItem {
  id: string;
  tripId: string;
  text: string;
  completed: boolean;
  assignedTo?: string;
  assignedToName?: string;
  createdAt: string;
}

// Voting Types
export interface Poll {
  id: string;
  tripId: string;
  question: string;
  options: PollOption[];
  createdBy: string;
  createdAt: string;
  isActive: boolean;
  lockedOptionId?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: string[];
  voterNames: string[];
}

// Itinerary Types
export interface ItineraryDay {
  id: string;
  tripId: string;
  date: string;
  dayNumber: number;
  activities: Activity[];
}

export interface Activity {
  id: string;
  time: string;
  title: string;
  description?: string;
  location?: string;
}

// Activity Types
export interface ActivityItem {
  id: string;
  type: 'expense' | 'trip' | 'checklist' | 'vote' | 'member';
  title: string;
  description: string;
  timestamp: string;
  tripId?: string;
  tripName?: string;
}

// Solo Trip Request
export interface JoinRequest {
  id: string;
  tripId: string;
  userId: string;
  userName: string;
  message: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// App State
export interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  trips: Trip[];
  expenses: Expense[];
  checklistItems: ChecklistItem[];
  polls: Poll[];
  itineraryDays: ItineraryDay[];
  activities: ActivityItem[];
  joinRequests: JoinRequest[];
}

// Navigation
export type Page = 
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'my-trips'
  | 'trip-detail'
  | 'solo-traveler'
  | 'expenses'
  | 'profile';
