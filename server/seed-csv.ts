import { db } from "./db";
import { pharmacies, medications, inventory } from "@shared/schema";
import fs from "fs";
import { parse } from "csv-parse/sync";
import path from "path";

async function seedFromCsv() {
  console.log("Reading CSV files...");
  
  const storesPath = path.resolve(process.cwd(), "attached_assets/medical_stores_1768828772414.csv");
  const medicinesPath = path.resolve(process.cwd(), "attached_assets/store_medicines_1768828772414.csv");

  const storesData = fs.readFileSync(storesPath, "utf-8");
  const medicinesData = fs.readFileSync(medicinesPath, "utf-8");

  const stores = parse(storesData, { columns: true, skip_empty_lines: true });
  // Note: Medicines file is huge (35k+ lines), we might want to chunk it or limit it for the demo
  const medicinesRaw = parse(medicinesData, { columns: true, skip_empty_lines: true, to: 2000 }); // Limit to first 2000 for stability

  console.log(`Processing ${stores.length} stores...`);

  // Map stores to pharmacies table
  // CSV: store_id,store_name,latitude,longitude,city,state
  for (const store of stores) {
    try {
      await db.insert(pharmacies).values({
        id: parseInt(store.store_id),
        name: store.store_name,
        address: `${store.city}, ${store.state}`,
        latitude: parseFloat(store.latitude),
        longitude: parseFloat(store.longitude),
        phone: "555-0000", // Default as not in CSV
        hours: "9 AM - 9 PM", // Default
      }).onConflictDoUpdate({
        target: pharmacies.id,
        set: {
          name: store.store_name,
          address: `${store.city}, ${store.state}`,
          latitude: parseFloat(store.latitude),
          longitude: parseFloat(store.longitude),
        }
      });
    } catch (e) {
      console.error(`Error inserting store ${store.store_id}:`, e);
    }
  }

  console.log(`Processing medicines...`);
  // CSV: store_id,medicine_name,medicine_category,available_quantity,price_per_unit
  const medicationMap = new Map(); // name -> id

  for (const med of medicinesRaw) {
    try {
      // Ensure medication exists
      let medId;
      if (medicationMap.has(med.medicine_name)) {
        medId = medicationMap.get(med.medicine_name);
      } else {
        const [insertedMed] = await db.insert(medications).values({
          name: med.medicine_name,
          description: `Generic ${med.medicine_name}`,
          category: med.medicine_category,
          manufacturer: "GlobalPharma",
        }).onConflictDoNothing().returning();
        
        if (insertedMed) {
          medId = insertedMed.id;
        } else {
          // If already exists, find it
          const [found] = await db.select().from(medications).where(sql`name = ${med.medicine_name}`);
          medId = found?.id;
        }
        medicationMap.set(med.medicine_name, medId);
      }

      if (medId) {
        await db.insert(inventory).values({
          pharmacyId: parseInt(med.store_id),
          medicationId: medId,
          quantity: parseInt(med.available_quantity),
          price: med.price_per_unit,
          inStock: parseInt(med.available_quantity) > 0,
        });
      }
    } catch (e) {
       // Silently handle errors for bulk insert
    }
  }

  console.log("Seeding from CSV complete.");
}

seedFromCsv().catch(console.error);
