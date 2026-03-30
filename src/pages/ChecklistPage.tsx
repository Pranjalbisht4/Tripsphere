import { useState } from 'react';
import {
  ArrowLeft,
  Compass,
  CheckSquare,
  Square,
  Plus,
  User,
} from 'lucide-react';
import { useAppStore } from '@/store';
import type { ChecklistItem, Trip } from '@/types';

export function ChecklistPage() {
  const checklistItems = useAppStore((state: { checklistItems: ChecklistItem[] }) => state.checklistItems);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string } | null }) => state.currentUser);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const toggleChecklistItem = useAppStore((state: { toggleChecklistItem: (id: string) => void }) => state.toggleChecklistItem);
  const addChecklistItem = useAppStore((state: { addChecklistItem: (item: Omit<ChecklistItem, 'id' | 'createdAt'>) => void }) => state.addChecklistItem);

  const [selectedTrip, setSelectedTrip] = useState<string>('all');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [newItemText, setNewItemText] = useState('');
  const [newItemTrip, setNewItemTrip] = useState<string>(trips[0]?.id || '');
  const [showAddForm, setShowAddForm] = useState(false);

  const filteredItems = checklistItems
    .filter((item: ChecklistItem) => selectedTrip === 'all' || item.tripId === selectedTrip)
    .filter((item: ChecklistItem) => {
      if (filter === 'pending') return !item.completed;
      if (filter === 'completed') return item.completed;
      return true;
    });

  const total = filteredItems.length;
  const completed = filteredItems.filter((i: ChecklistItem) => i.completed).length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const getTripName = (tripId: string) => trips.find((t: Trip) => t.id === tripId)?.name || 'Unknown Trip';

  const handleAdd = () => {
    if (!newItemText.trim() || !newItemTrip) return;
    addChecklistItem({
      tripId: newItemTrip,
      text: newItemText.trim(),
      completed: false,
      assignedTo: currentUser?.id,
      assignedToName: currentUser?.name,
    });
    setNewItemText('');
    setShowAddForm(false);
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA]">
      {/* Header */}
      <header className="bg-white border-b border-[#1A1D2B]/5 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-4">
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
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {/* Title row */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1D2B] flex items-center gap-3">
              <CheckSquare className="w-8 h-8 text-[#4C8BFF]" />
              Checklist
            </h1>
            <p className="text-[#6B7280] mt-1">Track tasks across all your trips</p>
          </div>
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="flex items-center gap-2 bg-[#4C8BFF] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Task
          </button>
        </div>

        {/* Add Task Form */}
        {showAddForm && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 border border-[#4C8BFF]/20">
            <h3 className="font-semibold text-[#1A1D2B] mb-4">New Task</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                placeholder="What needs to be done?"
                className="flex-1 px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] text-[#1A1D2B]"
              />
              <select
                value={newItemTrip}
                onChange={(e) => setNewItemTrip(e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] text-[#1A1D2B]"
              >
                {trips.map((t: Trip) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button
                onClick={handleAdd}
                className="px-5 py-2.5 bg-[#4C8BFF] text-white rounded-xl font-medium hover:bg-[#3A7AEE] transition-colors whitespace-nowrap"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="font-semibold text-[#1A1D2B]">Overall Progress</span>
            <span className="text-sm font-medium text-[#4C8BFF]">{completed}/{total} completed</span>
          </div>
          <div className="w-full bg-[#F4F6FA] rounded-full h-3">
            <div
              className="bg-[#4C8BFF] h-3 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-sm text-[#6B7280] mt-2">{progress}% done</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF] text-[#1A1D2B]"
          >
            <option value="all">All Trips</option>
            {trips.map((t: Trip) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            {(['all', 'pending', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                  filter === f
                    ? 'bg-[#4C8BFF] text-white'
                    : 'bg-white text-[#6B7280] hover:bg-[#F4F6FA]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Checklist Items */}
        <div className="space-y-3">
          {filteredItems.length > 0 ? (
            filteredItems.map((item: ChecklistItem) => (
              <div
                key={item.id}
                className={`bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4 transition-all ${
                  item.completed ? 'opacity-60' : ''
                }`}
              >
                <button
                  onClick={() => toggleChecklistItem(item.id)}
                  className="flex-shrink-0 transition-transform hover:scale-110"
                >
                  {item.completed ? (
                    <CheckSquare className="w-6 h-6 text-green-500" />
                  ) : (
                    <Square className="w-6 h-6 text-[#6B7280]" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-[#1A1D2B] ${item.completed ? 'line-through text-[#6B7280]' : ''}`}>
                    {item.text}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-[#4C8BFF] bg-[#4C8BFF]/10 px-2 py-0.5 rounded-full">
                      {getTripName(item.tripId)}
                    </span>
                    {item.assignedToName && (
                      <span className="flex items-center gap-1 text-xs text-[#6B7280]">
                        <User className="w-3 h-3" />
                        {item.assignedToName}
                      </span>
                    )}
                  </div>
                </div>

                {item.completed && (
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full whitespace-nowrap">
                    Done ✓
                  </span>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
              <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckSquare className="w-8 h-8 text-[#6B7280]" />
              </div>
              <p className="text-[#6B7280] font-medium">No tasks found</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="text-[#4C8BFF] text-sm font-medium mt-2 hover:underline"
              >
                Add your first task
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
