import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const pharmacies = pgTable("pharmacies", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  phone: text("phone").notNull(),
  hours: text("hours").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const medications = pgTable("medications", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // e.g., "Antibiotic", "Painkiller"
  manufacturer: text("manufacturer").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const inventory = pgTable("inventory", {
  id: serial("id").primaryKey(),
  pharmacyId: integer("pharmacy_id").references(() => pharmacies.id).notNull(),
  medicationId: integer("medication_id").references(() => medications.id).notNull(),
  quantity: integer("quantity").notNull().default(0),
  price: numeric("price").notNull(), // using numeric for currency
  inStock: boolean("in_stock").default(false),
  lastUpdated: timestamp("last_updated").defaultNow(),
});

// === RELATIONS ===

export const pharmaciesRelations = relations(pharmacies, ({ many }) => ({
  inventory: many(inventory),
}));

export const medicationsRelations = relations(medications, ({ many }) => ({
  inventory: many(inventory),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  pharmacy: one(pharmacies, {
    fields: [inventory.pharmacyId],
    references: [pharmacies.id],
  }),
  medication: one(medications, {
    fields: [inventory.medicationId],
    references: [medications.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertPharmacySchema = createInsertSchema(pharmacies).omit({ id: true, createdAt: true });
export const insertMedicationSchema = createInsertSchema(medications).omit({ id: true, createdAt: true });
export const insertInventorySchema = createInsertSchema(inventory).omit({ id: true, lastUpdated: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Pharmacy = typeof pharmacies.$inferSelect;
export type Medication = typeof medications.$inferSelect;
export type Inventory = typeof inventory.$inferSelect;

export type InsertPharmacy = z.infer<typeof insertPharmacySchema>;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type InsertInventory = z.infer<typeof insertInventorySchema>;

// Complex types for responses
export interface MedicationAvailability {
  pharmacy: Pharmacy;
  price: string;
  quantity: number;
  inStock: boolean;
  distance?: number; // Calculated on the fly if user provides location
}

export type SearchResponse = MedicationAvailability[];

export type UpdateInventoryRequest = Partial<InsertInventory>;

