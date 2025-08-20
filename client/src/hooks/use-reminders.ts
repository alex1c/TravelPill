import { useState, useEffect } from "react";
import { Reminder, MedicationHistory } from "@shared/schema";
import { storage } from "@/lib/storage";
import { reminderManager } from "@/lib/reminders";

export function useReminders() {
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [overdueReminders, setOverdueReminders] = useState<Reminder[]>([]);
  const [history, setHistory] = useState<MedicationHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = () => {
      const upcoming = reminderManager.getUpcomingReminders();
      const overdue = reminderManager.getOverdueReminders();
      const medicationHistory = storage.getHistory();
      
      setUpcomingReminders(upcoming);
      setOverdueReminders(overdue);
      setHistory(medicationHistory);
      setIsLoading(false);
    };

    loadData();
    
    // Update every minute
    const interval = setInterval(loadData, 60000);
    
    return () => clearInterval(interval);
  }, []);

  const markMedicationTaken = (reminderId: string, takenTime?: Date) => {
    reminderManager.markMedicationTaken(reminderId, takenTime);
    
    // Refresh data
    const upcoming = reminderManager.getUpcomingReminders();
    const overdue = reminderManager.getOverdueReminders();
    const medicationHistory = storage.getHistory();
    
    setUpcomingReminders(upcoming);
    setOverdueReminders(overdue);
    setHistory(medicationHistory);
  };

  const snoozeMedication = (reminderId: string, minutes: number = 10) => {
    reminderManager.snoozeMedication(reminderId, minutes);
    
    // Refresh data
    const upcoming = reminderManager.getUpcomingReminders();
    const overdue = reminderManager.getOverdueReminders();
    
    setUpcomingReminders(upcoming);
    setOverdueReminders(overdue);
  };

  const markMedicationMissed = (reminderId: string) => {
    const reminder = [...upcomingReminders, ...overdueReminders].find(r => r.id === reminderId);
    if (reminder) {
      const historyEntry: MedicationHistory = {
        id: `${reminderId}-missed`,
        medicationId: reminder.medicationId,
        medicationName: reminder.medicationName,
        scheduledTime: reminder.scheduledTime,
        status: 'missed',
        dosage: reminder.dosage,
        createdAt: new Date().toISOString()
      };
      
      storage.addHistoryEntry(historyEntry);
      setHistory(prev => [...prev, historyEntry]);
      
      // Remove from overdue
      setOverdueReminders(prev => prev.filter(r => r.id !== reminderId));
    }
  };

  const getTodayStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayHistory = history.filter(h => {
      const historyDate = new Date(h.scheduledTime);
      return historyDate >= today && historyDate < tomorrow;
    });

    const taken = todayHistory.filter(h => h.status === 'taken').length;
    const missed = todayHistory.filter(h => h.status === 'missed').length;
    const remaining = upcomingReminders.filter(r => {
      const reminderDate = new Date(r.scheduledTime);
      return reminderDate >= today && reminderDate < tomorrow;
    }).length;

    const total = taken + missed + remaining;
    const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;

    return {
      taken,
      missed,
      remaining,
      total,
      adherence
    };
  };

  return {
    upcomingReminders,
    overdueReminders,
    history,
    isLoading,
    markMedicationTaken,
    snoozeMedication,
    markMedicationMissed,
    getTodayStats
  };
}
