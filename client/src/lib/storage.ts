import { Medication, MedicationHistory, Reminder } from "@shared/schema";

const STORAGE_KEYS = {
  MEDICATIONS: 'medtracker_medications',
  HISTORY: 'medtracker_history',
  REMINDERS: 'medtracker_reminders',
  SETTINGS: 'medtracker_settings'
};

export interface AppSettings {
  notificationsEnabled: boolean;
  timezone: string;
  reminderOffset: number; // minutes before reminder
  theme: 'light' | 'dark';
}

export class LocalStorageManager {
  private static instance: LocalStorageManager;

  static getInstance(): LocalStorageManager {
    if (!LocalStorageManager.instance) {
      LocalStorageManager.instance = new LocalStorageManager();
    }
    return LocalStorageManager.instance;
  }

  // Medications
  getMedications(): Medication[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MEDICATIONS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveMedications(medications: Medication[]): void {
    localStorage.setItem(STORAGE_KEYS.MEDICATIONS, JSON.stringify(medications));
  }

  addMedication(medication: Medication): void {
    const medications = this.getMedications();
    medications.push(medication);
    this.saveMedications(medications);
  }

  updateMedication(id: string, updatedMedication: Medication): void {
    const medications = this.getMedications();
    const index = medications.findIndex(med => med.id === id);
    if (index !== -1) {
      medications[index] = updatedMedication;
      this.saveMedications(medications);
    }
  }

  deleteMedication(id: string): void {
    const medications = this.getMedications();
    const filtered = medications.filter(med => med.id !== id);
    this.saveMedications(filtered);
  }

  // History
  getHistory(): MedicationHistory[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveHistory(history: MedicationHistory[]): void {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  }

  addHistoryEntry(entry: MedicationHistory): void {
    const history = this.getHistory();
    history.push(entry);
    this.saveHistory(history);
  }

  // Reminders
  getReminders(): Reminder[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.REMINDERS);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveReminders(reminders: Reminder[]): void {
    localStorage.setItem(STORAGE_KEYS.REMINDERS, JSON.stringify(reminders));
  }

  addReminder(reminder: Reminder): void {
    const reminders = this.getReminders();
    reminders.push(reminder);
    this.saveReminders(reminders);
  }

  updateReminder(id: string, updatedReminder: Reminder): void {
    const reminders = this.getReminders();
    const index = reminders.findIndex(rem => rem.id === id);
    if (index !== -1) {
      reminders[index] = updatedReminder;
      this.saveReminders(reminders);
    }
  }

  // Settings
  getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : {
        notificationsEnabled: false,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        reminderOffset: 0,
        theme: 'light'
      };
    } catch {
      return {
        notificationsEnabled: false,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        reminderOffset: 0,
        theme: 'light'
      };
    }
  }

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }
}

export const storage = LocalStorageManager.getInstance();
