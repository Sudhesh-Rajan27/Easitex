import { z } from "zod";

const parseArrayField = (fieldName) =>
  z.preprocess((val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (!trimmed) return [];
      if (trimmed.startsWith("[")) {
        try {
          return JSON.parse(trimmed);
        } catch {
          /* fall through */
        }
      }
      return trimmed.split(",").map((t) => t.trim()).filter(Boolean);
    }
    return [];
  }, z.array(z.string().trim().min(1, `${fieldName} item cannot be empty.`)).default([]));

export const createAssessmentSchema = z.object({
  // Section 1: Company Information
  companyName: z
    .string({ required_error: "Company name is required." })
    .trim()
    .min(2, "Company name must be at least 2 characters."),

  businessType: z
    .string({ required_error: "Business type is required." })
    .trim()
    .min(2, "Business type is required."),

  industry: z
    .string({ required_error: "Industry is required." })
    .trim()
    .min(2, "Industry is required."),

  country: z.string().trim().optional().default("Germany"),

  headquarters: z
    .string({ required_error: "Headquarters location is required." })
    .trim()
    .min(2, "Headquarters location is required."),

  yearEstablished: z.number().int().optional().default(2000),
  employeeCount: z.number().int().min(1, "Employee count must be at least 1."),
  annualRevenue: z.string().trim().optional().nullable(),
  website: z.string().trim().optional().nullable(),
  companyDescription: z.string().trim().optional().nullable(),

  // Section 2: Manufacturing Information
  manufacturingFacilities: z.number().int().optional().default(1),
  productsManufactured: parseArrayField("Products manufactured"),
  productionVolume: z.string().trim().optional().nullable(),
  rawMaterials: parseArrayField("Raw materials"),
  supplierCountries: parseArrayField("Supplier countries"),
  exportCountries: parseArrayField("Export countries"),
  manufacturingProcesses: parseArrayField("Manufacturing processes"),

  // Section 3: Environmental Practices
  renewableEnergyPercentage: z.number().min(0).max(100).optional().default(0),
  primaryEnergySource: z.string().trim().optional().default("Grid Electricity"),
  waterManagement: z.string().trim().optional().nullable(),
  wasteManagement: z.string().trim().optional().nullable(),
  chemicalManagement: z.string().trim().optional().nullable(),
  recyclingProgram: z.string().trim().optional().nullable(),
  carbonReductionInitiatives: parseArrayField("Carbon reduction initiatives"),

  // Section 4: Certifications
  certifications: parseArrayField("Certifications"),
  certificationsList: z
    .array(
      z.object({
        name: z.string().trim().min(1),
        status: z.enum(["ACTIVE", "EXPIRED", "IN_PROGRESS", "PENDING"]).optional().default("ACTIVE"),
        expiryDate: z.string().optional().nullable(),
        certificateNumber: z.string().optional().nullable(),
      })
    )
    .optional()
    .default([]),

  // Section 5: Sustainability Goals
  carbonNeutralTarget: z.number().optional().default(2030),
  waterReductionGoal: z.string().trim().optional().nullable(),
  wasteReductionGoal: z.string().trim().optional().nullable(),
  renewableEnergyGoal: z.number().optional().default(100),
  sustainabilityObjectives: parseArrayField("Sustainability objectives"),

  // Section 6: Regulatory Scope
  markets: parseArrayField("Markets"),
  applicableRegulations: parseArrayField("Applicable regulations"),
});

export const updateAssessmentSchema = createAssessmentSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided to update assessment.",
  }
);
