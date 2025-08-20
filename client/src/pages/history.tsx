import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useReminders } from "@/hooks/use-reminders";

type FilterType = 'all' | 'taken' | 'missed' | 'snoozed';
type PeriodType = 'today' | 'week' | 'month' | 'all';

export function History() {
  const [filter, setFilter] = useState<FilterType>('all');
  const [period, setPeriod] = useState<PeriodType>('week');
  const { history, isLoading } = useReminders();

  const getFilteredHistory = () => {
    let filtered = history;

    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter(h => h.status === filter);
    }

    // Filter by period
    const now = new Date();
    let startDate = new Date();

    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'all':
      default:
        startDate = new Date(0); // Beginning of time
        break;
    }

    if (period !== 'all') {
      filtered = filtered.filter(h => new Date(h.scheduledTime) >= startDate);
    }

    // Sort by scheduled time (newest first)
    return filtered.sort((a, b) => 
      new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime()
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'taken':
        return <Badge className="bg-ios-green bg-opacity-20 text-ios-green">Taken</Badge>;
      case 'missed':
        return <Badge className="bg-ios-red bg-opacity-20 text-ios-red">Missed</Badge>;
      case 'snoozed':
        return <Badge className="bg-ios-orange bg-opacity-20 text-ios-orange">Snoozed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getAdherenceStats = () => {
    const filteredHistory = getFilteredHistory();
    const total = filteredHistory.length;
    const taken = filteredHistory.filter(h => h.status === 'taken').length;
    const missed = filteredHistory.filter(h => h.status === 'missed').length;
    const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;

    return { total, taken, missed, adherence };
  };

  const stats = getAdherenceStats();
  const filteredHistory = getFilteredHistory();

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <div className="p-4">Loading history...</div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="p-4">
          <h1 className="text-xl font-semibold mb-4" data-testid="history-title">Medication History</h1>
          
          {/* Filters */}
          <div className="flex space-x-3 mb-4">
            <Select value={period} onValueChange={(value) => setPeriod(value as PeriodType)}>
              <SelectTrigger className="flex-1" data-testid="select-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">Last Month</SelectItem>
                <SelectItem value="all">All Time</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filter} onValueChange={(value) => setFilter(value as FilterType)}>
              <SelectTrigger className="flex-1" data-testid="select-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="taken">Taken</SelectItem>
                <SelectItem value="missed">Missed</SelectItem>
                <SelectItem value="snoozed">Snoozed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Stats Summary */}
          <div className="bg-ios-light-gray rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Adherence Rate</span>
              <span className="text-lg font-bold text-ios-blue" data-testid="adherence-rate">
                {stats.adherence}%
              </span>
            </div>
            <div className="bg-white rounded-full h-2 mb-2">
              <div 
                className="bg-ios-blue h-2 rounded-full transition-all" 
                style={{ width: `${stats.adherence}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-ios-gray">
              <span data-testid="total-medications">Total: {stats.total}</span>
              <span data-testid="taken-medications">Taken: {stats.taken}</span>
              <span data-testid="missed-medications">Missed: {stats.missed}</span>
            </div>
          </div>
        </div>
      </header>

      {/* History List */}
      <div className="p-4">
        {filteredHistory.length === 0 ? (
          <Card className="text-center py-8">
            <CardContent>
              <div className="w-16 h-16 bg-ios-gray bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-history text-ios-gray text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold mb-2" data-testid="no-history-title">
                No History Found
              </h3>
              <p className="text-sm text-ios-gray">
                {filter === 'all' 
                  ? "Start taking your medications to build up your history."
                  : `No ${filter} medications found for the selected period.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((entry) => (
              <Card key={entry.id} className="shadow-sm">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        {getStatusBadge(entry.status)}
                        <span className="text-xs text-ios-gray">
                          {new Date(entry.scheduledTime).toLocaleDateString()}
                        </span>
                      </div>
                      <h3 className="font-semibold" data-testid={`history-medication-${entry.id}`}>
                        {entry.medicationName}
                      </h3>
                      <p className="text-sm text-ios-gray" data-testid={`history-dosage-${entry.id}`}>
                        {entry.dosage}
                      </p>
                      <div className="text-xs text-ios-gray mt-1">
                        <div data-testid={`history-scheduled-${entry.id}`}>
                          Scheduled: {new Date(entry.scheduledTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                        {entry.takenTime && (
                          <div data-testid={`history-taken-${entry.id}`}>
                            Taken: {new Date(entry.takenTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-ios-gray">
                        {new Date(entry.scheduledTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                      {entry.notes && (
                        <p className="text-xs text-ios-gray mt-1" data-testid={`history-notes-${entry.id}`}>
                          {entry.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Padding for bottom nav */}
      <div className="h-20"></div>
    </div>
  );
}
