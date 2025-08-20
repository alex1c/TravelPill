import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMedicationSchema, insertMedicationHistorySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Medications routes
  app.get("/api/medications", async (req, res) => {
    try {
      const medications = await storage.getMedications();
      res.json(medications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  app.post("/api/medications", async (req, res) => {
    try {
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.createMedication(validatedData);
      res.json(medication);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication data" });
    }
  });

  app.put("/api/medications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertMedicationSchema.parse(req.body);
      const medication = await storage.updateMedication(id, validatedData);
      if (!medication) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json(medication);
    } catch (error) {
      res.status(400).json({ message: "Invalid medication data" });
    }
  });

  app.delete("/api/medications/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteMedication(id);
      if (!deleted) {
        return res.status(404).json({ message: "Medication not found" });
      }
      res.json({ message: "Medication deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete medication" });
    }
  });

  // Medication history routes
  app.get("/api/history", async (req, res) => {
    try {
      const history = await storage.getMedicationHistory();
      res.json(history);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch history" });
    }
  });

  app.post("/api/history", async (req, res) => {
    try {
      const validatedData = insertMedicationHistorySchema.parse(req.body);
      const history = await storage.createMedicationHistory(validatedData);
      res.json(history);
    } catch (error) {
      res.status(400).json({ message: "Invalid history data" });
    }
  });

  // Reminders routes
  app.get("/api/reminders", async (req, res) => {
    try {
      const reminders = await storage.getReminders();
      res.json(reminders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
