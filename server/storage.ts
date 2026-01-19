import { db } from "./db";
import {
  pharmacies,
  medications,
  inventory,
  type Pharmacy,
  type Medication,
  type Inventory,
  type InsertPharmacy,
  type InsertMedication,
  type InsertInventory,
} from "@shared/schema";
import { eq, like, ilike, and, sql } from "drizzle-orm";

export interface IStorage {
  // Pharmacies
  getPharmacies(): Promise<Pharmacy[]>;
  getPharmacy(id: number): Promise<Pharmacy | undefined>;
  createPharmacy(pharmacy: InsertPharmacy): Promise<Pharmacy>;

  // Medications
  getMedications(search?: string): Promise<Medication[]>;
  getMedication(id: number): Promise<Medication | undefined>;
  createMedication(medication: InsertMedication): Promise<Medication>;

  // Inventory
  getInventory(pharmacyId: number): Promise<(Inventory & { medication: Medication })[]>;
  getMedicationAvailability(medicationName: string): Promise<(Inventory & { pharmacy: Pharmacy })[]>;
  createInventory(item: InsertInventory): Promise<Inventory>;
  updateInventory(id: number, updates: Partial<InsertInventory>): Promise<Inventory | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getPharmacies(): Promise<Pharmacy[]> {
    return await db.select().from(pharmacies);
  }

  async getPharmacy(id: number): Promise<Pharmacy | undefined> {
    const [result] = await db.select().from(pharmacies).where(eq(pharmacies.id, id));
    return result;
  }

  async createPharmacy(pharmacy: InsertPharmacy): Promise<Pharmacy> {
    const [result] = await db.insert(pharmacies).values(pharmacy).returning();
    return result;
  }

  async getMedications(search?: string): Promise<Medication[]> {
    if (search) {
      return await db
        .select()
        .from(medications)
        .where(ilike(medications.name, `%${search}%`));
    }
    return await db.select().from(medications);
  }

  async getMedication(id: number): Promise<Medication | undefined> {
    const [result] = await db.select().from(medications).where(eq(medications.id, id));
    return result;
  }

  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [result] = await db.insert(medications).values(medication).returning();
    return result;
  }

  async getInventory(pharmacyId: number): Promise<(Inventory & { medication: Medication })[]> {
    const results = await db
      .select({
        inventory: inventory,
        medication: medications,
      })
      .from(inventory)
      .innerJoin(medications, eq(inventory.medicationId, medications.id))
      .where(eq(inventory.pharmacyId, pharmacyId));
    
    return results.map(row => ({ ...row.inventory, medication: row.medication }));
  }

  async getMedicationAvailability(medicationName: string): Promise<(Inventory & { pharmacy: Pharmacy })[]> {
    const results = await db
      .select({
        inventory: inventory,
        pharmacy: pharmacies,
      })
      .from(inventory)
      .innerJoin(pharmacies, eq(inventory.pharmacyId, pharmacies.id))
      .innerJoin(medications, eq(inventory.medicationId, medications.id))
      .where(ilike(medications.name, `%${medicationName}%`));

    return results.map(row => ({ ...row.inventory, pharmacy: row.pharmacy }));
  }

  async createInventory(item: InsertInventory): Promise<Inventory> {
    const [result] = await db.insert(inventory).values(item).returning();
    return result;
  }

  async updateInventory(id: number, updates: Partial<InsertInventory>): Promise<Inventory | undefined> {
    const [result] = await db
      .update(inventory)
      .set({ ...updates, lastUpdated: new Date() })
      .where(eq(inventory.id, id))
      .returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
