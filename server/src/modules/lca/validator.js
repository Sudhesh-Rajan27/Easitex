// ─────────────────────────────────────────────────
//  src/modules/lca/validator.js
//  Zod validation schemas for LCA calculation requests
// ─────────────────────────────────────────────────

import { z } from "zod";

export const calculateLCASchema = z.object({
  productName: z
    .string({ required_error: "Product name is required." })
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(150, "Product name must not exceed 150 characters."),

  productCategory: z
    .string({ required_error: "Product category is required." })
    .trim()
    .min(2, "Product category is required."),

  weight: z
    .number({ required_error: "Product weight is required." })
    .gt(0, "Product weight must be greater than 0."),

  functionalUnit: z.string().optional().default("1 Apparel Unit"),
  systemBoundary: z.enum(["Cradle-to-Gate", "Cradle-to-Grave", "Gate-to-Gate"]).optional().default("Cradle-to-Gate"),

  rawMaterials: z
    .array(
      z.object({
        materialName: z.string().min(1),
        percentage: z.number().min(0).max(100),
        originCountry: z.string().optional(),
        transportDistance: z.number().optional(),
        transportMode: z.enum(["Truck", "Rail", "Ship", "Air"]).optional(),
      })
    )
    .optional()
    .default([]),

  electricityConsumption: z.number().min(0).optional().default(0),
  waterConsumption: z.number().min(0).optional().default(0),
  fuelConsumption: z.number().min(0).optional().default(0),
  wasteGenerated: z.number().min(0).optional().default(0),

  transportation: z
    .array(
      z.object({
        from: z.string().optional(),
        to: z.string().optional(),
        distance: z.number().min(0),
        transportMode: z.enum(["Truck", "Rail", "Ship", "Air"]).optional(),
      })
    )
    .optional()
    .default([]),

  packagingMaterial: z.string().optional().default("RECYCLABLE POLYBAG"),
  packagingWeight: z.number().min(0).optional().default(0.02),

  landfillPercentage: z.number().min(0).max(100).optional().default(30),
  incinerationPercentage: z.number().min(0).max(100).optional().default(20),
  recyclingPercentage: z.number().min(0).max(100).optional().default(50),
  upcyclablePercentage: z.number().min(0).max(100).optional().default(25),
  repairabilityRating: z.number().min(1).max(10).optional().default(8),
  lifespanExtensionYears: z.number().min(0).optional().default(3),
});
