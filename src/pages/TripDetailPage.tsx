import { useState } from 'react';
import { MapPin, 
  Calendar,
  Users,
  ArrowLeft,
  Compass,
  Plus,
  Trash2,
  Check,
  Lock,
  Wallet,
  CheckSquare,
  Vote,
  Clock
} from 'lucide-react';
import { useAppStore } from '@/store';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import type { Trip, Expense, ChecklistItem, Poll } from '@/types';

export function TripDetailPage() {
  const selectedTripId = useAppStore((state: { selectedTripId: string | null }) => state.selectedTripId);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const expenses = useAppStore((state: { expenses: Expense[] }) => state.expenses);
  const checklistItems = useAppStore((state: { checklistItems: ChecklistItem[] }) => state.checklistItems);
  const polls = useAppStore((state: { polls: Poll[] }) => state.polls);
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string } | null }) => state.currentUser);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const addExpense = useAppStore((state: { addExpense: (expense: Omit<Expense, 'id'>) => void }) => state.addExpense);
  const addChecklistItem = useAppStore((state: { addChecklistItem: (item: Omit<ChecklistItem, 'id' | 'createdAt'>) => void }) => state.addChecklistItem);
  const toggleChecklistItem = useAppStore((state: { toggleChecklistItem: (itemId: string) => void }) => state.toggleChecklistItem);
  const createPoll = useAppStore((state: { createPoll: (poll: Omit<Poll, 'id' | 'createdAt' | 'isActive'>) => void }) => state.createPoll);
  const voteOnPoll = useAppStore((state: { voteOnPoll: (pollId: string, optionId: string) => void }) => state.voteOnPoll);
  const lockPoll = useAppStore((state: { lockPoll: (pollId: string, optionId: string) => void }) => state.lockPoll);

  const trip = trips.find((t: Trip) => t.id === selectedTripId);
  
  const [activeTab, setActiveTab] = useState('overview');
  
  // Dialog states
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [isChecklistDialogOpen, setIsChecklistDialogOpen] = useState(false);
  const [isPollDialogOpen, setIsPollDialogOpen] = useState(false);
  
  // Form states
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', paidBy: '' });
  const [newChecklistItem, setNewChecklistItem] = useState({ text: '', assignedTo: '' });
  const [newPoll, setNewPoll] = useState({ question: '', options: ['', ''] });

  if (!trip) {
    return (
      <div className="min-h-screen bg-[#F4F6FA] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#6B7280] mb-4">Trip not found</p>
          <button 
            onClick={() => setCurrentPage('my-trips')}
            className="bg-[#4C8BFF] text-white px-6 py-3 rounded-xl font-medium"
          >
            Back to My Trips
          </button>
        </div>
      </div>
    );
  }

  const tripExpenses = expenses.filter((e: Expense) => e.tripId === trip.id);
  const tripChecklist = checklistItems.filter((c: ChecklistItem) => c.tripId === trip.id);
  const tripPolls = polls.filter((p: Poll) => p.tripId === trip.id);

  const totalExpenses = tripExpenses.reduce((sum: number, e: Expense) => sum + e.amount, 0);
  const completedChecklist = tripChecklist.filter((c: ChecklistItem) => c.completed).length;
  const checklistProgress = tripChecklist.length > 0 ? (completedChecklist / tripChecklist.length) * 100 : 0;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const handleAddExpense = () => {
    if (newExpense.description && newExpense.amount) {
      addExpense({
        tripId: trip.id,
        description: newExpense.description,
        amount: parseFloat(newExpense.amount),
        paidBy: currentUser?.id || '1',
        paidByName: currentUser?.name || 'You',
        date: new Date().toISOString().split('T')[0],
        splitType: 'equal',
        splits: trip.members.map((m: { id: string; name: string }) => ({
          userId: m.id,
          userName: m.name,
          amount: parseFloat(newExpense.amount) / trip.members.length,
          paid: m.id === (currentUser?.id || '1'),
        })),
      });
      setIsExpenseDialogOpen(false);
      setNewExpense({ description: '', amount: '', paidBy: '' });
    }
  };

  const handleAddChecklistItem = () => {
    if (newChecklistItem.text) {
      addChecklistItem({
        tripId: trip.id,
        text: newChecklistItem.text,
        completed: false,
        assignedTo: newChecklistItem.assignedTo || undefined,
        assignedToName: newChecklistItem.assignedTo ? trip.members.find((m: { id: string; name: string }) => m.id === newChecklistItem.assignedTo)?.name : undefined,
      });
      setIsChecklistDialogOpen(false);
      setNewChecklistItem({ text: '', assignedTo: '' });
    }
  };

  const handleCreatePoll = () => {
    if (newPoll.question && newPoll.options.filter((o: string) => o).length >= 2) {
      createPoll({
        tripId: trip.id,
        question: newPoll.question,
        options: newPoll.options.filter((o: string) => o).map((text: string) => ({
          id: Date.now().toString() + Math.random(),
          text,
          votes: [],
          voterNames: [],
        })),
        createdBy: currentUser?.id || '1',
      });
      setIsPollDialogOpen(false);
      setNewPoll({ question: '', options: ['', ''] });
    }
  };

  const addPollOption = () => {
    setNewPoll({ ...newPoll, options: [...newPoll.options, ''] });
  };

  const updatePollOption = (index: number, value: string) => {
    const newOptions = [...newPoll.options];
    newOptions[index] = value;
    setNewPoll({ ...newPoll, options: newOptions });
  };

  const removePollOption = (index: number) => {
    if (newPoll.options.length > 2) {
      setNewPoll({ ...newPoll, options: newPoll.options.filter((_, i) => i !== index) });
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      {/* Header */}
      <header className="bg-white border-b border-[#1A1D2B]/5 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setCurrentPage('my-trips')}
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

      {/* Trip Hero */}
      <div className="relative h-64 lg:h-80">
        <img 
          src={trip.image} 
          alt={trip.destination}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                trip.status === 'upcoming' ? 'bg-green-500 text-white' :
                trip.status === 'ongoing' ? 'bg-[#4C8BFF] text-white' :
                'bg-gray-500 text-white'
              }`}>
                {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
              </span>
              {trip.isSoloTrip && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500 text-white">
                  Solo Trip
                </span>
              )}
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">{trip.name}</h1>
            <p className="text-white/80 flex items-center gap-2">
              <MapPin className="w-5 h-5" /> {trip.destination}
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-white p-1 rounded-xl mb-6">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-[#4C8BFF] data-[state=active]:text-white">
              Overview
            </TabsTrigger>
            <TabsTrigger value="expenses" className="rounded-lg data-[state=active]:bg-[#4C8BFF] data-[state=active]:text-white">
              Expenses
            </TabsTrigger>
            <TabsTrigger value="checklist" className="rounded-lg data-[state=active]:bg-[#4C8BFF] data-[state=active]:text-white">
              Checklist
            </TabsTrigger>
            <TabsTrigger value="voting" className="rounded-lg data-[state=active]:bg-[#4C8BFF] data-[state=active]:text-white">
              Voting
            </TabsTrigger>
            <TabsTrigger value="itinerary" className="rounded-lg data-[state=active]:bg-[#4C8BFF] data-[state=active]:text-white">
              Itinerary
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#1A1D2B] mb-4">About This Trip</h2>
                  <p className="text-[#6B7280] leading-relaxed">{trip.description}</p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#1A1D2B] mb-4">Trip Details</h2>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-[#4C8BFF]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#6B7280]">Start Date</p>
                        <p className="font-medium text-[#1A1D2B]">{formatDate(trip.startDate)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-[#4C8BFF]" />
                      </div>
                      <div>
                        <p className="text-sm text-[#6B7280]">End Date</p>
                        <p className="font-medium text-[#1A1D2B]">{formatDate(trip.endDate)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#1A1D2B] mb-4">Members</h2>
                  <div className="space-y-3">
                    {trip.members.map((member: { id: string; name: string; role: string }) => (
                      <div key={member.id} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#4C8BFF]/10 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-[#4C8BFF]" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-[#1A1D2B]">{member.name}</p>
                          <p className="text-xs text-[#6B7280]">{member.role === 'admin' ? 'Admin' : 'Member'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-xl font-bold text-[#1A1D2B] mb-4">Quick Stats</h2>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#6B7280]">Total Expenses</span>
                        <span className="font-medium text-[#1A1D2B]">${totalExpenses.toFixed(2)}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#6B7280]">Checklist Progress</span>
                        <span className="font-medium text-[#1A1D2B]">{Math.round(checklistProgress)}%</span>
                      </div>
                      <Progress value={checklistProgress} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-[#6B7280]">Active Polls</span>
                        <span className="font-medium text-[#1A1D2B]">{tripPolls.filter((p: Poll) => p.isActive).length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Expenses Tab */}
          <TabsContent value="expenses" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1D2B]">Trip Expenses</h2>
              <button 
                onClick={() => setIsExpenseDialogOpen(true)}
                className="flex items-center gap-2 bg-[#4C8BFF] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Expense
              </button>
            </div>

            {tripExpenses.length > 0 ? (
              <div className="space-y-4">
                {tripExpenses.map((expense: Expense) => (
                  <div key={expense.id} className="bg-white rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-[#1A1D2B]">{expense.description}</h3>
                        <p className="text-sm text-[#6B7280] mt-1">
                          Paid by {expense.paidByName} on {expense.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-[#1A1D2B]">${expense.amount.toFixed(2)}</p>
                        <p className="text-sm text-[#6B7280]">{expense.splitType} split</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[#1A1D2B]/5">
                      <p className="text-sm font-medium text-[#1A1D2B] mb-2">Split Details</p>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {expense.splits.map((split: { userId: string; userName: string; amount: number; paid: boolean }) => (
                          <div key={split.userId} className="flex items-center justify-between p-3 bg-[#F4F6FA] rounded-xl">
                            <span className="text-sm text-[#1A1D2B]">{split.userName}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">${split.amount.toFixed(2)}</span>
                              {split.paid ? (
                                <span className="px-2 py-0.5 bg-green-100 text-green-600 text-xs rounded-full">Paid</span>
                              ) : (
                                <span className="px-2 py-0.5 bg-amber-100 text-amber-600 text-xs rounded-full">Pending</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Wallet className="w-8 h-8 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-semibold text-[#1A1D2B] mb-2">No expenses yet</h3>
                <p className="text-[#6B7280] mb-4">Start tracking shared costs for this trip</p>
                <button 
                  onClick={() => setIsExpenseDialogOpen(true)}
                  className="bg-[#4C8BFF] text-white px-6 py-2 rounded-xl font-medium"
                >
                  Add First Expense
                </button>
              </div>
            )}
          </TabsContent>

          {/* Checklist Tab */}
          <TabsContent value="checklist" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#1A1D2B]">Trip Checklist</h2>
                <p className="text-[#6B7280] text-sm mt-1">
                  {completedChecklist} of {tripChecklist.length} items completed
                </p>
              </div>
              <button 
                onClick={() => setIsChecklistDialogOpen(true)}
                className="flex items-center gap-2 bg-[#4C8BFF] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
              >
                <Plus className="w-5 h-5" />
                Add Item
              </button>
            </div>

            <Progress value={checklistProgress} className="h-2" />

            {tripChecklist.length > 0 ? (
              <div className="bg-white rounded-2xl shadow-sm divide-y divide-[#1A1D2B]/5">
                {tripChecklist.map((item: ChecklistItem) => (
                  <div key={item.id} className="p-4 flex items-center gap-4">
                    <button
                      onClick={() => toggleChecklistItem(item.id)}
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                        item.completed 
                          ? 'bg-[#4C8BFF] border-[#4C8BFF]' 
                          : 'border-[#1A1D2B]/20 hover:border-[#4C8BFF]'
                      }`}
                    >
                      {item.completed && <Check className="w-4 h-4 text-white" />}
                    </button>
                    <div className="flex-1">
                      <p className={`font-medium ${item.completed ? 'line-through text-[#6B7280]' : 'text-[#1A1D2B]'}`}>
                        {item.text}
                      </p>
                      {item.assignedToName && (
                        <p className="text-xs text-[#6B7280] mt-0.5">
                          Assigned to {item.assignedToName}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckSquare className="w-8 h-8 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-semibold text-[#1A1D2B] mb-2">No checklist items</h3>
                <p className="text-[#6B7280] mb-4">Add tasks and packing items for your trip</p>
                <button 
                  onClick={() => setIsChecklistDialogOpen(true)}
                  className="bg-[#4C8BFF] text-white px-6 py-2 rounded-xl font-medium"
                >
                  Add First Item
                </button>
              </div>
            )}
          </TabsContent>

          {/* Voting Tab */}
          <TabsContent value="voting" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1D2B]">Polls & Decisions</h2>
              <button 
                onClick={() => setIsPollDialogOpen(true)}
                className="flex items-center gap-2 bg-[#4C8BFF] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create Poll
              </button>
            </div>

            {tripPolls.length > 0 ? (
              <div className="space-y-4">
                {tripPolls.map((poll: Poll) => (
                  <div key={poll.id} className="bg-white rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-[#1A1D2B]">{poll.question}</h3>
                        <p className="text-sm text-[#6B7280] mt-1">
                          Created by {poll.createdBy === currentUser?.id ? 'you' : 'a member'}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        poll.isActive ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {poll.isActive ? 'Active' : 'Closed'}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {poll.options.map((option: { id: string; text: string; votes: string[]; voterNames: string[] }) => {
                        const totalVotes = poll.options.reduce((sum: number, o: { votes: string[] }) => sum + o.votes.length, 0);
                        const percentage = totalVotes > 0 ? (option.votes.length / totalVotes) * 100 : 0;
                        const hasVoted = option.votes.includes(currentUser?.id || '');
                        const isWinner = poll.lockedOptionId === option.id;

                        return (
                          <div key={option.id} className="relative">
                            <button
                              onClick={() => poll.isActive && voteOnPoll(poll.id, option.id)}
                              disabled={!poll.isActive}
                              className={`w-full p-4 rounded-xl border-2 text-left transition-all relative overflow-hidden ${
                                hasVoted 
                                  ? 'border-[#4C8BFF] bg-[#4C8BFF]/5' 
                                  : isWinner
                                  ? 'border-green-500 bg-green-50'
                                  : 'border-[#1A1D2B]/10 hover:border-[#4C8BFF]/50'
                              }`}
                            >
                              <div 
                                className="absolute left-0 top-0 bottom-0 bg-[#4C8BFF]/10 transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                              <div className="relative flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="font-medium text-[#1A1D2B]">{option.text}</span>
                                  {isWinner && <span className="text-green-600 text-sm font-medium">Winner</span>}
                                </div>
                                <span className="text-sm text-[#6B7280]">
                                  {option.votes.length} votes ({Math.round(percentage)}%)
                                </span>
                              </div>
                            </button>
                            {poll.isActive && poll.createdBy === currentUser?.id && (
                              <button
                                onClick={() => lockPoll(poll.id, option.id)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#6B7280] hover:text-green-600 transition-colors"
                                title="Lock this as final decision"
                              >
                                <Lock className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
                <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Vote className="w-8 h-8 text-[#6B7280]" />
                </div>
                <h3 className="text-lg font-semibold text-[#1A1D2B] mb-2">No polls yet</h3>
                <p className="text-[#6B7280] mb-4">Create polls to make decisions as a group</p>
                <button 
                  onClick={() => setIsPollDialogOpen(true)}
                  className="bg-[#4C8BFF] text-white px-6 py-2 rounded-xl font-medium"
                >
                  Create First Poll
                </button>
              </div>
            )}
          </TabsContent>

          {/* Itinerary Tab */}
          <TabsContent value="itinerary" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#1A1D2B]">Trip Itinerary</h2>
              <button className="flex items-center gap-2 bg-[#4C8BFF] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors">
                <Plus className="w-5 h-5" />
                Add Day
              </button>
            </div>

            <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
              <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-[#6B7280]" />
              </div>
              <h3 className="text-lg font-semibold text-[#1A1D2B] mb-2">No itinerary yet</h3>
              <p className="text-[#6B7280] mb-4">Plan your day-by-day activities</p>
              <button className="bg-[#4C8BFF] text-white px-6 py-2 rounded-xl font-medium">
                Start Planning
              </button>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Add Expense Dialog */}
      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">Add Expense</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Description</label>
              <Input
                value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                placeholder="e.g., Hotel booking"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Amount ($)</label>
              <Input
                type="number"
                value={newExpense.amount}
                onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })}
                placeholder="0.00"
              />
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsExpenseDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddExpense} className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                Add Expense
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Checklist Item Dialog */}
      <Dialog open={isChecklistDialogOpen} onOpenChange={setIsChecklistDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">Add Checklist Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Item</label>
              <Input
                value={newChecklistItem.text}
                onChange={(e) => setNewChecklistItem({ ...newChecklistItem, text: e.target.value })}
                placeholder="e.g., Book flight tickets"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Assign to (optional)</label>
              <select
                value={newChecklistItem.assignedTo}
                onChange={(e) => setNewChecklistItem({ ...newChecklistItem, assignedTo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#1A1D2B]/10 focus:outline-none focus:ring-2 focus:ring-[#4C8BFF]"
              >
                <option value="">Unassigned</option>
                {trip.members.map((member: { id: string; name: string }) => (
                  <option key={member.id} value={member.id}>{member.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsChecklistDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleAddChecklistItem} className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                Add Item
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Poll Dialog */}
      <Dialog open={isPollDialogOpen} onOpenChange={setIsPollDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-[#1A1D2B]">Create Poll</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Question</label>
              <Input
                value={newPoll.question}
                onChange={(e) => setNewPoll({ ...newPoll, question: e.target.value })}
                placeholder="e.g., Where should we stay?"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#1A1D2B] mb-2">Options</label>
              <div className="space-y-2">
                {newPoll.options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={option}
                      onChange={(e) => updatePollOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                    />
                    {newPoll.options.length > 2 && (
                      <button 
                        onClick={() => removePollOption(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button 
                onClick={addPollOption}
                className="mt-2 text-[#4C8BFF] font-medium text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add another option
              </button>
            </div>
            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsPollDialogOpen(false)} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleCreatePoll} className="flex-1 bg-[#4C8BFF] hover:bg-[#3A7AEE]">
                Create Poll
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
