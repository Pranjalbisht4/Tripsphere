import { useState } from 'react';
import { ArrowLeft,
  Compass,
  Wallet,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useAppStore } from '@/store';
import type { Trip, Expense } from '@/types';

export function ExpensesPage() {
  const expenses = useAppStore((state: { expenses: Expense[] }) => state.expenses);
  const trips = useAppStore((state: { trips: Trip[] }) => state.trips);
  const currentUser = useAppStore((state: { currentUser: { id: string } | null }) => state.currentUser);
  const setCurrentPage = useAppStore((state: { setCurrentPage: (page: string) => void }) => state.setCurrentPage);

  const [selectedTrip, setSelectedTrip] = useState<string>('all');

  // Filter expenses by trip
  const filteredExpenses = selectedTrip === 'all' 
    ? expenses 
    : expenses.filter((e: Expense) => e.tripId === selectedTrip);

  // Calculate totals
  const totalPaid = filteredExpenses
    .filter((e: Expense) => e.paidBy === currentUser?.id)
    .reduce((sum: number, e: Expense) => sum + e.amount, 0);

  const totalOwed = filteredExpenses
    .flatMap((e: Expense) => e.splits)
    .filter((s: { userId: string; paid: boolean }) => s.userId === currentUser?.id && !s.paid)
    .reduce((sum: number, s: { amount: number }) => sum + s.amount, 0);

  const totalSettled = filteredExpenses
    .flatMap((e: Expense) => e.splits)
    .filter((s: { userId: string; paid: boolean }) => s.userId === currentUser?.id && s.paid)
    .reduce((sum: number, s: { amount: number }) => sum + s.amount, 0);

  const pendingCount = filteredExpenses.filter((e: Expense) => 
    e.splits.some((s: { userId: string; paid: boolean }) => s.userId === currentUser?.id && !s.paid)
  ).length;

  const getTripName = (tripId: string) => {
    const trip = trips.find((t: Trip) => t.id === tripId);
    return trip?.name || 'Unknown Trip';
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
        <div className="mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-[#1A1D2B]">Expenses Overview</h1>
          <p className="text-[#6B7280] mt-1">
            Track and manage all your trip expenses
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Total Paid</p>
            <p className="text-2xl font-bold text-[#1A1D2B]">${totalPaid.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-amber-500" />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">You Owe</p>
            <p className="text-2xl font-bold text-[#1A1D2B]">${totalOwed.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#4C8BFF]/10 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#4C8BFF]" />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Settled</p>
            <p className="text-2xl font-bold text-[#1A1D2B]">${totalSettled.toFixed(2)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-red-500" />
              </div>
            </div>
            <p className="text-[#6B7280] text-sm mb-1">Pending</p>
            <p className="text-2xl font-bold text-[#1A1D2B]">{pendingCount}</p>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-4 mb-6">
          <label className="text-sm font-medium text-[#1A1D2B]">Filter by trip:</label>
          <select
            value={selectedTrip}
            onChange={(e) => setSelectedTrip(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#1A1D2B]/10 bg-white focus:outline-none focus:ring-2 focus:ring-[#4C8BFF]"
          >
            <option value="all">All Trips</option>
            {trips.map((trip: Trip) => (
              <option key={trip.id} value={trip.id}>{trip.name}</option>
            ))}
          </select>
        </div>

        {/* Expenses Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F4F6FA]">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Trip</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Description</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Date</th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Amount</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Paid By</th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Your Share</th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-[#1A1D2B]">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1D2B]/5">
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map((expense: Expense) => {
                    const userSplit = expense.splits.find((s: { userId: string }) => s.userId === currentUser?.id);
                    return (
                      <tr key={expense.id} className="hover:bg-[#F4F6FA]/50">
                        <td className="px-6 py-4">
                          <span className="font-medium text-[#1A1D2B]">{getTripName(expense.tripId)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[#1A1D2B]">{expense.description}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[#6B7280]">{expense.date}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-medium text-[#1A1D2B]">${expense.amount.toFixed(2)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[#6B7280]">{expense.paidByName}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {userSplit ? (
                            <span className="font-medium text-[#1A1D2B]">${userSplit.amount.toFixed(2)}</span>
                          ) : (
                            <span className="text-[#6B7280]">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {userSplit ? (
                            userSplit.paid ? (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-medium">
                                <CheckCircle className="w-3 h-3" /> Paid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-600 rounded-full text-xs font-medium">
                                <AlertCircle className="w-3 h-3" /> Pending
                              </span>
                            )
                          ) : (
                            <span className="text-[#6B7280]">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="w-16 h-16 bg-[#F4F6FA] rounded-full flex items-center justify-center mx-auto mb-4">
                        <Wallet className="w-8 h-8 text-[#6B7280]" />
                      </div>
                      <p className="text-[#6B7280]">No expenses found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Settlement Summary */}
        {filteredExpenses.length > 0 && (
          <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#1A1D2B] mb-4">Settlement Summary</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-600 mb-1">You're owed</p>
                <p className="text-2xl font-bold text-green-700">
                  ${filteredExpenses
                    .filter((e: Expense) => e.paidBy === currentUser?.id)
                    .flatMap((e: Expense) => e.splits)
                    .filter((s: { userId: string; paid: boolean }) => s.userId !== currentUser?.id && !s.paid)
                    .reduce((sum: number, s: { amount: number }) => sum + s.amount, 0)
                    .toFixed(2)}
                </p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl">
                <p className="text-sm text-amber-600 mb-1">You owe</p>
                <p className="text-2xl font-bold text-amber-700">${totalOwed.toFixed(2)}</p>
              </div>
              <div className="p-4 bg-[#4C8BFF]/10 rounded-xl">
                <p className="text-sm text-[#4C8BFF] mb-1">Net balance</p>
                <p className={`text-2xl font-bold ${
                  totalPaid - totalOwed >= 0 ? 'text-green-600' : 'text-amber-600'
                }`}>
                  {totalPaid - totalOwed >= 0 ? '+' : ''}${(totalPaid - totalOwed).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
