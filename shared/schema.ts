import { z } from "zod";

export const medicationSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Medication name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  frequency: z.enum(["once", "twice", "thrice", "four_times", "as_needed"]),
  times: z.array(z.string()), // Array of time strings like "08:00", "20:00"
  startDate: z.string(), // ISO date string
  endDate: z.string().optional(), // ISO date string
  instructions: z.string().optional(),
  isActive: z.boolean().default(true),
  createdAt: z.string(), // ISO date string
  updatedAt: z.string(), // ISO date string
});

export const insertMedicationSchema = medicationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const medicationHistorySchema = z.object({
  id: z.string(),
  medicationId: z.string(),
  medicationName: z.string(),
  scheduledTime: z.string(), // ISO date string
  takenTime: z.string().optional(), // ISO date string
  status: z.enum(["taken", "missed", "snoozed"]),
  dosage: z.string(),
  notes: z.string().optional(),
  createdAt: z.string(), // ISO date string
});

export const insertMedicationHistorySchema = medicationHistorySchema.omit({
  id: true,
  createdAt: true,
});

export const reminderSchema = z.object({
  id: z.string(),
  medicationId: z.string(),
  medicationName: z.string(),
  scheduledTime: z.string(), // ISO date string
  dosage: z.string(),
  isActive: z.boolean().default(true),
  snoozedUntil: z.string().optional(), // ISO date string
  createdAt: z.string(), // ISO date string
});

export const insertReminderSchema = reminderSchema.omit({
  id: true,
  createdAt: true,
});

export type Medication = z.infer<typeof medicationSchema>;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type MedicationHistory = z.infer<typeof medicationHistorySchema>;
export type InsertMedicationHistory = z.infer<typeof insertMedicationHistorySchema>;
export type Reminder = z.infer<typeof reminderSchema>;
export type InsertReminder = z.infer<typeof insertReminderSchema>;
