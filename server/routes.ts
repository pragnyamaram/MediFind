import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { insertInventorySchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Medications
  app.get(api.medications.list.path, async (req, res) => {
    const search = req.query.search as string | undefined;
    const results = await storage.getMedications(search);
    res.json(results);
  });

  app.get(api.medications.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const result = await storage.getMedication(id);
    if (!result) return res.status(404).json({ message: "Medication not found" });
    res.json(result);
  });

  // Search Logic (Core Feature)
  app.get(api.medications.search.path, async (req, res) => {
    const query = req.query.query as string;
    const lat = req.query.lat ? Number(req.query.lat) : undefined;
    const lng = req.query.lng ? Number(req.query.lng) : undefined;

    if (!query) return res.status(400).json({ message: "Query parameter is required" });

    const available = await storage.getMedicationAvailability(query);
    
    // Transform to response format
    const results = available.map(item => {
      let distance = 0;
      if (lat && lng) {
        // Simple Haversine approximation or just Euclidean for demo if needed
        // But let's do a simple Euclidean distance calculation for sorting
        // 1 deg lat ~ 111km. 
        const dx = (item.pharmacy.longitude - lng) * 111 * Math.cos(lat * (Math.PI / 180));
        const dy = (item.pharmacy.latitude - lat) * 111;
        distance = Math.sqrt(dx * dx + dy * dy);
      }

      return {
        pharmacy: item.pharmacy,
        price: item.price,
        quantity: item.quantity,
        inStock: item.inStock ?? false,
        distance: distance ? Number(distance.toFixed(2)) : undefined,
      };
    });

    // Sort by distance if location provided
    if (lat && lng) {
      results.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }

    res.json(results);
  });

  // Pharmacies
  app.get(api.pharmacies.list.path, async (req, res) => {
    const results = await storage.getPharmacies();
    res.json(results);
  });

  app.get(api.pharmacies.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const pharmacy = await storage.getPharmacy(id);
    if (!pharmacy) return res.status(404).json({ message: "Pharmacy not found" });

    const inventory = await storage.getInventory(id);
    res.json({ ...pharmacy, inventory });
  });

  // Inventory Update
  app.patch(api.inventory.update.path, async (req, res) => {
    const id = Number(req.params.id);
    try {
      const updates = insertInventorySchema.partial().parse(req.body);
      const updated = await storage.updateInventory(id, updates);
      if (!updated) return res.status(404).json({ message: "Inventory item not found" });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Seed Data Endpoint (Hidden or auto-run)
  // We'll run this check on startup
  await seedDatabase();
  
  return httpServer;
}

// Simple seed function to call from index.ts or just invoke here if storage is empty
// Note: In a real app, use a migration script. Here we do a quick check.
export async function seedDatabase() {
  const existing = await storage.getPharmacies();
  if (existing.length === 0) {
    console.log("Seeding database...");
    
    // Pharmacies (Simulated locations in a city center, e.g., NYC/SF)
    const p1 = await storage.createPharmacy({
      name: "City Central Pharmacy",
      address: "123 Main St, Downtown",
      phone: "555-0101",
      hours: "24 Hours",
      latitude: 40.7128,
      longitude: -74.0060,
    });

    const p2 = await storage.createPharmacy({
      name: "HealthPlus Drugstore",
      address: "456 Oak Ave, Uptown",
      phone: "555-0102",
      hours: "8 AM - 10 PM",
      latitude: 40.7150,
      longitude: -74.0090,
    });
    
    const p3 = await storage.createPharmacy({
      name: "Neighborhood Chemist",
      address: "789 Pine Ln, Suburbs",
      phone: "555-0103",
      hours: "9 AM - 6 PM",
      latitude: 40.7110,
      longitude: -74.0040,
    });

    // Medications
    const m1 = await storage.createMedication({
      name: "Amoxicillin 500mg",
      description: "Antibiotic used to treat bacterial infections.",
      category: "Antibiotics",
      manufacturer: "PharmaCorp",
    });

    const m2 = await storage.createMedication({
      name: "Ibuprofen 200mg",
      description: "Nonsteroidal anti-inflammatory drug (NSAID).",
      category: "Pain Relief",
      manufacturer: "GenericLabs",
    });

    const m3 = await storage.createMedication({
      name: "Lisinopril 10mg",
      description: "ACE inhibitor used to treat high blood pressure.",
      category: "Cardiovascular",
      manufacturer: "HeartHealth",
    });
    
    const m4 = await storage.createMedication({
      name: "Albuterol Inhaler",
      description: "Bronchodilator for asthma relief.",
      category: "Respiratory",
      manufacturer: "AirFlow",
    });

    // Inventory
    // City Central has everything
    await storage.createInventory({ pharmacyId: p1.id, medicationId: m1.id, quantity: 100, price: "12.99", inStock: true });
    await storage.createInventory({ pharmacyId: p1.id, medicationId: m2.id, quantity: 500, price: "5.99", inStock: true });
    await storage.createInventory({ pharmacyId: p1.id, medicationId: m3.id, quantity: 50, price: "8.50", inStock: true });
    await storage.createInventory({ pharmacyId: p1.id, medicationId: m4.id, quantity: 20, price: "45.00", inStock: true });

    // HealthPlus missing Amoxicillin
    await storage.createInventory({ pharmacyId: p2.id, medicationId: m1.id, quantity: 0, price: "13.50", inStock: false });
    await storage.createInventory({ pharmacyId: p2.id, medicationId: m2.id, quantity: 200, price: "6.50", inStock: true });
    await storage.createInventory({ pharmacyId: p2.id, medicationId: m4.id, quantity: 15, price: "42.00", inStock: true });

    // Neighborhood only has basics
    await storage.createInventory({ pharmacyId: p3.id, medicationId: m2.id, quantity: 100, price: "4.99", inStock: true });
    
    console.log("Seeding complete.");
  }
}
