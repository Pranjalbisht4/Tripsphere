import { useState } from 'react';
import {
  ArrowLeft,
  Compass,
  Vote,
  Plus,
  CheckCircle,
  Lock,
  Users,
  BarChart2,
} from 'lucide-react';
import { useAppStore } from '@/store';
import type { Poll, PollOption, Trip } from '@/types';

export function VotingPage() {
  const polls = useAppStore((state: { polls: Poll[] }) => state.polls);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const currentUser = useAppStore((state: { currentUser: { id: string; name: string } | null }) => state.currentUser);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);
  const voteOnPoll = useAppStore((state: { voteOnPoll: (pollId: string, optionId: string) => void }) => state.voteOnPoll);
  const lockPoll = useAppStore((state: { lockPoll: (pollId: string, optionId: string) => void }) => state.lockPoll);
  const createPoll = useAppStore((state: { createPoll: (poll: Omit<Poll, 'id' | 'createdAt' | 'isActive'>) => void }) => state.createPoll);

  const [selectedTrip, setSelectedTrip] = useState<string>('all');
  const [filter, setFilter] = useState<'all' | 'active' | 'closed'>('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '']);
  const [newTripId, setNewTripId] = useState<string>(trips[0]?.id || '');

  const filteredPolls = polls
    .filter((p: Poll) => selectedTrip === 'all' || p.tripId === selectedTrip)
    .filter((p: Poll) => {
      if (filter === 'active') return p.isActive;
      if (filter === 'closed') return !p.isActive;
      return true;
    });

  const getTripName = (tripId: string) => trips.find((t: Trip) => t.id === tripId)?.name || 'Unknown Trip';

  const getUserVote = (poll: Poll) =>
    poll.options.find((opt: PollOption) => opt.votes.includes(currentUser?.id || ''))?.id;

  const getTotalVotes = (poll: Poll) =>
    poll.options.reduce((sum: number, opt: PollOption) => sum + opt.votes.length, 0);

  const getOptionPercent = (poll: Poll, opt: PollOption) => {
    const total = getTotalVotes(poll);
    return total === 0 ? 0 : Math.round((opt.votes.length / total) * 100);
  };

  const handleCreatePoll = () => {
    const validOptions = newOptions.filter((o) => o.trim());
    if (!newQuestion.trim() || validOptions.length < 2 || !newTripId) return;
    createPoll({
      tripId: newTripId,
      question: newQuestion.trim(),
      options: validOptions.map((text, i) => ({
        id: `${Date.now()}-${i}`,
        text: text.trim(),
        votes: [],
        voterNames: [],
      })),
      createdBy: currentUser?.id || '1',
    });
    setNewQuestion('');
    setNewOptions(['', '']);
    setShowCreateForm(false);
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
              <Vote className="w-8 h-8 text-purple-500" />
              Voting
            </h1>
            <p className="text-[#6B7280] mt-1">Vote on decisions for your trips</p>
          </div>
          <button
            onClick={() => setShowCreateForm((v) => !v)}
            className="flex items-center gap-2 bg-purple-500 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-purple-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Poll
          </button>
        </div>

        {/* Create Poll Form */}
        {showCreateForm && (
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 border border-purple-200">
            <h3 className="font-semibold text-[#1A1D2B] mb-4">New Poll</h3>
            <div className="space-y-4">
              <input
                type="text"
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                placeholder="What's the question?"
                className="w-full px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-purple-400 text-[#1A1D2B]"
              />
              <select
                value={newTripId}
                onChange={(e) => setNewTripId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-purple-400 text-[#1A1D2B]"
              >
                {trips.map((t: Trip) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <div className="space-y-2">
                {newOptions.map((opt, i) => (
                  <input
                    key={i}
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const updated = [...newOptions];
                      updated[i] = e.target.value;
                      setNewOptions(updated);
                    }}
                    placeholder={`Option ${i + 1}`}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-[#F4F6FA] focus:outline-none focus:ring-2 focus:ring-purple-400 text-[#1A1D2B]"
                  />
                ))}
                <button
                  onClick={() => setNewOptions([...newOptions, ''])}
                  className="text-sm text-purple-500 hover:underline"
                >
                  + Add option
                </button>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCreatePoll}
                  className="flex-1 py-2.5 bg-purple-500 text-white rounded-xl font-medium hover:bg-purple-600 transition-colors"
                >
                  Create Poll
                </button>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="px-5 py-2.5 bg-[#F4F6FA] text-[#6B7280] rounded-xl font-medium hover:bg-[#E7EBF4] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400 text-[#1A1D2B]"
          >
            <option value="all">All Trips</option>
            {trips.map((t: Trip) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            {(['all', 'active', 'closed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                  filter === f
                    ? 'bg-purple-500 text-white'
                    : 'bg-white text-[#6B7280] hover:bg-[#F4F6FA]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Poll Cards */}
        <div className="space-y-6">
          {filteredPolls.length > 0 ? (
            filteredPolls.map((poll: Poll) => {
              const userVote = getUserVote(poll);
              const totalVotes = getTotalVotes(poll);

              return (
                <div key={poll.id} className="bg-white rounded-2xl p-6 shadow-sm">
                  {/* Poll Header */}
                  <div className="flex items-start justify-between mb-5">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-purple-500 bg-purple-50 px-2.5 py-0.5 rounded-full">
                          {getTripName(poll.tripId)}
                        </span>
                        {poll.isActive ? (
                          <span className="text-xs font-medium text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                            Active
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#6B7280] bg-[#F4F6FA] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Lock className="w-3 h-3" />
                            Closed
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-[#1A1D2B] text-lg">{poll.question}</h3>
                      <p className="text-[#6B7280] text-sm mt-1 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <BarChart2 className="w-6 h-6 text-purple-300 flex-shrink-0 mt-1" />
                  </div>

                  {/* Options */}
                  <div className="space-y-3">
                    {poll.options.map((opt: PollOption) => {
                      const percent = getOptionPercent(poll, opt);
                      const isUserVote = opt.id === userVote;
                      const isLocked = !poll.isActive && opt.id === poll.lockedOptionId;

                      return (
                        <div key={opt.id}>
                          <button
                            onClick={() => poll.isActive && voteOnPoll(poll.id, opt.id)}
                            disabled={!poll.isActive}
                            className={`w-full text-left relative overflow-hidden rounded-xl border-2 transition-all ${
                              isLocked
                                ? 'border-purple-400 bg-purple-50'
                                : isUserVote
                                ? 'border-[#4C8BFF] bg-[#4C8BFF]/5'
                                : poll.isActive
                                ? 'border-[#1A1D2B]/10 hover:border-[#4C8BFF]/40 hover:bg-[#F4F6FA] cursor-pointer'
                                : 'border-[#1A1D2B]/5 bg-white cursor-default'
                            }`}
                          >
                            {/* Progress fill */}
                            <div
                              className={`absolute inset-0 transition-all duration-700 ${
                                isLocked ? 'bg-purple-100' : 'bg-[#4C8BFF]/8'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                            <div className="relative flex items-center justify-between px-4 py-3">
                              <div className="flex items-center gap-2">
                                {isLocked && <CheckCircle className="w-4 h-4 text-purple-500" />}
                                {isUserVote && !isLocked && <CheckCircle className="w-4 h-4 text-[#4C8BFF]" />}
                                <span className={`font-medium ${isLocked ? 'text-purple-700' : 'text-[#1A1D2B]'}`}>
                                  {opt.text}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-[#6B7280]">{opt.votes.length}</span>
                                <span className={`text-sm font-semibold min-w-[3rem] text-right ${
                                  isLocked ? 'text-purple-600' : 'text-[#4C8BFF]'
                                }`}>
                                  {percent}%
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Lock Poll (active polls only) */}
                  {poll.isActive && userVote && (
                    <div className="mt-4 pt-4 border-t border-[#1A1D2B]/5 flex justify-end">
                      <button
                        onClick={() => lockPoll(poll.id, userVote)}
                        className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-purple-600 transition-colors"
                      >
                        <Lock className="w-4 h-4" />
                        Lock this result
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
              <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Vote className="w-8 h-8 text-purple-300" />
              </div>
              <p className="text-[#6B7280] font-medium">No polls found</p>
              <button
                onClick={() => setShowCreateForm(true)}
                className="text-purple-500 text-sm font-medium mt-2 hover:underline"
              >
                Create your first poll
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
