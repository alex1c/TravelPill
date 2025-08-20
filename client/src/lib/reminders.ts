import { Medication, Reminder, MedicationHistory } from "@shared/schema";
import { storage } from "./storage";
import { notificationManager } from "./notifications";

export class ReminderManager {
  private static instance: ReminderManager;
  private timers: Map<string, NodeJS.Timeout> = new Map();

  static getInstance(): ReminderManager {
    if (!ReminderManager.instance) {
      ReminderManager.instance = new ReminderManager();
    }
    return ReminderManager.instance;
  }

  generateRemindersForMedication(medication: Medication): Reminder[] {
    const reminders: Reminder[] = [];
    const now = new Date();
    const startDate = new Date(medication.startDate);
    const endDate = medication.endDate ? new Date(medication.endDate) : null;

    // Generate reminders for the next 30 days
    for (let day = 0; day < 30; day++) {
      const currentDate = new Date(Math.max(now.getTime(), startDate.getTime()));
      currentDate.setDate(currentDate.getDate() + day);

      // Skip if past end date
      if (endDate && currentDate > endDate) break;

      // Create reminders for each scheduled time
      medication.times.forEach(time => {
        const [hours, minutes] = time.split(':').map(Number);
        const reminderTime = new Date(currentDate);
        reminderTime.setHours(hours, minutes, 0, 0);

        // Only create future reminders
        if (reminderTime > now) {
          const reminder: Reminder = {
            id: `${medication.id}-${reminderTime.toISOString()}`,
            medicationId: medication.id,
            medicationName: medication.name,
            scheduledTime: reminderTime.toISOString(),
            dosage: medication.dosage,
            isActive: true,
            createdAt: now.toISOString()
          };
          reminders.push(reminder);
        }
      });
    }

    return reminders;
  }

  scheduleReminder(reminder: Reminder): void {
    const scheduledTime = new Date(reminder.scheduledTime);
    const now = new Date();
    const delay = scheduledTime.getTime() - now.getTime();

    if (delay <= 0) return; // Past reminder

    const timer = setTimeout(() => {
      notificationManager.showMedicationReminder(
        reminder.medicationName,
        reminder.dosage,
        scheduledTime
      );
      this.timers.delete(reminder.id);
    }, delay);

    this.timers.set(reminder.id, timer);
  }

  cancelReminder(reminderId: string): void {
    const timer = this.timers.get(reminderId);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(reminderId);
    }
  }

  rescheduleAllReminders(): void {
    // Clear all existing timers
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();

    // Get all active medications and generate new reminders
    const medications = storage.getMedications().filter(med => med.isActive);
    
    medications.forEach(medication => {
      const reminders = this.generateRemindersForMedication(medication);
      reminders.forEach(reminder => {
        this.scheduleReminder(reminder);
      });
    });
  }

  markMedicationTaken(reminderId: string, takenTime: Date = new Date()): void {
    const reminders = storage.getReminders();
    const reminder = reminders.find(r => r.id === reminderId);
    
    if (reminder) {
      // Add to history
      const historyEntry: MedicationHistory = {
        id: `${reminderId}-taken`,
        medicationId: reminder.medicationId,
        medicationName: reminder.medicationName,
        scheduledTime: reminder.scheduledTime,
        takenTime: takenTime.toISOString(),
        status: 'taken',
        dosage: reminder.dosage,
        createdAt: takenTime.toISOString()
      };
      
      storage.addHistoryEntry(historyEntry);
      this.cancelReminder(reminderId);
    }
  }

  snoozeMedication(reminderId: string, snoozeMinutes: number = 10): void {
    const reminders = storage.getReminders();
    const reminderIndex = reminders.findIndex(r => r.id === reminderId);
    
    if (reminderIndex !== -1) {
      const reminder = reminders[reminderIndex];
      const newTime = new Date();
      newTime.setMinutes(newTime.getMinutes() + snoozeMinutes);
      
      reminder.snoozedUntil = newTime.toISOString();
      
      this.cancelReminder(reminderId);
      this.scheduleReminder(reminder);
      
      storage.saveReminders(reminders);
    }
  }

  getUpcomingReminders(): Reminder[] {
    const reminders = storage.getReminders();
    const now = new Date();
    
    return reminders
      .filter(r => r.isActive && new Date(r.scheduledTime) > now)
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
      .slice(0, 10); // Next 10 reminders
  }

  getOverdueReminders(): Reminder[] {
    const reminders = storage.getReminders();
    const history = storage.getHistory();
    const now = new Date();
    
    return reminders.filter(r => {
      if (!r.isActive) return false;
      
      const scheduledTime = new Date(r.scheduledTime);
      const isOverdue = scheduledTime < now;
      
      // Check if already taken
      const wasTaken = history.some(h => 
        h.medicationId === r.medicationId &&
        Math.abs(new Date(h.scheduledTime).getTime() - scheduledTime.getTime()) < 60000 && // Within 1 minute
        h.status === 'taken'
      );
      
      return isOverdue && !wasTaken;
    });
  }
}

export const reminderManager = ReminderManager.getInstance();
