import { useState, useEffect } from "react";
import { Medication, InsertMedication } from "@shared/schema";
import { storage } from "@/lib/storage";
import { reminderManager } from "@/lib/reminders";

export function useMedications() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadMedications = () => {
      const stored = storage.getMedications();
      setMedications(stored);
      setIsLoading(false);
    };

    loadMedications();
  }, []);

  const addMedication = (medicationData: InsertMedication) => {
    const now = new Date().toISOString();
    const newMedication: Medication = {
      ...medicationData,
      id: `med_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: now,
      updatedAt: now
    };

    storage.addMedication(newMedication);
    setMedications(prev => [...prev, newMedication]);
    
    // Generate reminders for this medication
    reminderManager.rescheduleAllReminders();
    
    return newMedication;
  };

  const updateMedication = (id: string, medicationData: InsertMedication) => {
    const existing = medications.find(med => med.id === id);
    if (!existing) return null;

    const updatedMedication: Medication = {
      ...medicationData,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    };

    storage.updateMedication(id, updatedMedication);
    setMedications(prev => prev.map(med => med.id === id ? updatedMedication : med));
    
    // Reschedule reminders
    reminderManager.rescheduleAllReminders();
    
    return updatedMedication;
  };

  const deleteMedication = (id: string) => {
    storage.deleteMedication(id);
    setMedications(prev => prev.filter(med => med.id !== id));
    
    // Reschedule reminders
    reminderManager.rescheduleAllReminders();
  };

  const toggleMedicationActive = (id: string) => {
    const medication = medications.find(med => med.id === id);
    if (!medication) return;

    const updated = { ...medication, isActive: !medication.isActive };
    storage.updateMedication(id, updated);
    setMedications(prev => prev.map(med => med.id === id ? updated : med));
    
    // Reschedule reminders
    reminderManager.rescheduleAllReminders();
  };

  return {
    medications,
    isLoading,
    addMedication,
    updateMedication,
    deleteMedication,
    toggleMedicationActive
  };
}
