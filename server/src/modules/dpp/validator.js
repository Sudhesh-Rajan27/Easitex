import { z } from "zod";

export const generateDPPSchema = z.object({
  productName: z.string({ required_error: "Product name is required." }).trim().min(2),
  productCategory: z.string().trim().optional(),
  category: z.string().trim().optional(),
  productDescription: z.string().trim().optional(),
  description: z.string().trim().optional(),
  batchNumber: z.string().trim().optional(),
  manufacturingDate: z.union([z.string(), z.date()]).optional(),
  countryOfOrigin: z.string().trim().optional(),
  materialComposition: z.any().optional(),
  materials: z.any().optional(),
  recycledContentPercentage: z.number().optional(),
  recycledContent: z.number().optional(),
  gtin: z.string().trim().optional(),
  sku: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  repairable: z.boolean().optional(),
  recyclable: z.boolean().optional(),
});
