import { z } from 'zod';
import { insertPharmacySchema, insertMedicationSchema, insertInventorySchema, pharmacies, medications, inventory } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  medications: {
    list: {
      method: 'GET' as const,
      path: '/api/medications',
      input: z.object({
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof medications.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/medications/:id',
      responses: {
        200: z.custom<typeof medications.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    search: {
      method: 'GET' as const,
      path: '/api/search',
      input: z.object({
        query: z.string(), // Medication name
        lat: z.coerce.number().optional(),
        lng: z.coerce.number().optional(),
      }),
      responses: {
        200: z.array(z.custom<{
          pharmacy: typeof pharmacies.$inferSelect;
          price: string;
          quantity: number;
          inStock: boolean;
          distance?: number;
        }>()),
      },
    },
  },
  pharmacies: {
    list: {
      method: 'GET' as const,
      path: '/api/pharmacies',
      responses: {
        200: z.array(z.custom<typeof pharmacies.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/pharmacies/:id',
      responses: {
        200: z.custom<typeof pharmacies.$inferSelect & { inventory: any[] }>(), // Extended with inventory
        404: errorSchemas.notFound,
      },
    },
  },
  inventory: {
    update: {
      method: 'PATCH' as const,
      path: '/api/inventory/:id',
      input: insertInventorySchema.partial(),
      responses: {
        200: z.custom<typeof inventory.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
