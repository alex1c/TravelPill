import { type Medication, type InsertMedication, type MedicationHistory, type InsertMedicationHistory, type Reminder, type InsertReminder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getMedications(): Promise<Medication[]>;
  getMedication(id: string): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;
  updateMedication(id: string, medication: InsertMedication): Promise<Medication | undefined>;
  deleteMedication(id: string): Promise<boolean>;
  
  getMedicationHistory(): Promise<MedicationHistory[]>;
  createMedicationHistory(history: InsertMedicationHistory): Promise<MedicationHistory>;
  
  getReminders(): Promise<Reminder[]>;
  createReminder(reminder: InsertReminder): Promise<Reminder>;
  updateReminder(id: string, reminder: Partial<InsertReminder>): Promise<Reminder | undefined>;
}

export class MemStorage implements IStorage {
  private medications: Map<string, Medication>;
  private medicationHistory: Map<string, MedicationHistory>;
  private reminders: Map<string, Reminder>;

  constructor() {
    this.medications = new Map();
    this.medicationHistory = new Map();
    this.reminders = new Map();
  }

  async getMedications(): Promise<Medication[]> {
    return Array.from(this.medications.values());
  }

  async getMedication(id: string): Promise<Medication | undefined> {
    return this.medications.get(id);
  }

  async createMedication(insertMedication: InsertMedication): Promise<Medication> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const medication: Medication = { 
      ...insertMedication, 
      id,
      createdAt: now,
      updatedAt: now
    };
    this.medications.set(id, medication);
    return medication;
  }

  async updateMedication(id: string, insertMedication: InsertMedication): Promise<Medication | undefined> {
    const existing = this.medications.get(id);
    if (!existing) return undefined;
    
    const updated: Medication = {
      ...insertMedication,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    };
    this.medications.set(id, updated);
    return updated;
  }

  async deleteMedication(id: string): Promise<boolean> {
    return this.medications.delete(id);
  }

  async getMedicationHistory(): Promise<MedicationHistory[]> {
    return Array.from(this.medicationHistory.values());
  }

  async createMedicationHistory(insertHistory: InsertMedicationHistory): Promise<MedicationHistory> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const history: MedicationHistory = { 
      ...insertHistory, 
      id,
      createdAt: now
    };
    this.medicationHistory.set(id, history);
    return history;
  }

  async getReminders(): Promise<Reminder[]> {
    return Array.from(this.reminders.values());
  }

  async createReminder(insertReminder: InsertReminder): Promise<Reminder> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const reminder: Reminder = { 
      ...insertReminder, 
      id,
      createdAt: now
    };
    this.reminders.set(id, reminder);
    return reminder;
  }

  async updateReminder(id: string, updateData: Partial<InsertReminder>): Promise<Reminder | undefined> {
    const existing = this.reminders.get(id);
    if (!existing) return undefined;
    
    const updated: Reminder = {
      ...existing,
      ...updateData
    };
    this.reminders.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
