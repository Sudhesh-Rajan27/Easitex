import mongoose from "mongoose";

const { Schema, model } = mongoose;

const certificationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    status: { type: String, enum: ["ACTIVE", "EXPIRED", "IN_PROGRESS", "PENDING"], default: "ACTIVE" },
    expiryDate: { type: Date, default: null },
    certificateNumber: { type: String, trim: true, default: null },
  },
  { _id: false }
);

const assessmentSchema = new Schema(
  {
    // Owner
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required."],
      unique: true,
    },

    // ── Section 1: Company Information ──────────────
    companyName: { type: String, required: [true, "Company name is required."], trim: true },
    industry: { type: String, required: [true, "Industry is required."], trim: true },
    businessType: { type: String, required: [true, "Business type is required."], trim: true },
    country: { type: String, required: [true, "Country is required."], trim: true },
    headquarters: { type: String, required: [true, "Headquarters location is required."], trim: true },
    yearEstablished: { type: Number, default: 2000 },
    employeeCount: { type: Number, required: [true, "Employee count is required."], min: 1 },
    annualRevenue: { type: String, default: null, trim: true },
    website: { type: String, trim: true, default: null },
    companyDescription: { type: String, trim: true, default: null },

    // ── Section 2: Manufacturing Information ─────────
    manufacturingFacilities: { type: Number, default: 1 },
    productsManufactured: [{ type: String, trim: true }],
    productionVolume: { type: String, trim: true, default: null },
    rawMaterials: [{ type: String, trim: true }],
    supplierCountries: [{ type: String, trim: true }],
    exportCountries: [{ type: String, trim: true }],
    manufacturingProcesses: [{ type: String, trim: true }], // Knitting, Weaving, Dyeing, Printing, Finishing, Garment Assembly

    // ── Section 3: Environmental Practices ───────────
    renewableEnergyPercentage: { type: Number, default: 0, min: 0, max: 100 },
    primaryEnergySource: { type: String, trim: true, default: "Grid Electricity" },
    waterManagement: { type: String, trim: true, default: null },
    wasteManagement: { type: String, trim: true, default: null },
    chemicalManagement: { type: String, trim: true, default: null },
    recyclingProgram: { type: String, trim: true, default: null },
    carbonReductionInitiatives: [{ type: String, trim: true }],

    // ── Section 4: Certifications ────────────────────
    certificationsList: [certificationSchema],
    certifications: [{ type: String, trim: true }], // Legacy array e.g. ["GOTS", "OEKO-TEX"]

    // ── Section 5: Sustainability Goals ─────────────
    carbonNeutralTarget: { type: Number, default: 2030 },
    waterReductionGoal: { type: String, trim: true, default: "30% reduction by 2028" },
    wasteReductionGoal: { type: String, trim: true, default: "Zero Waste to Landfill by 2027" },
    renewableEnergyGoal: { type: Number, default: 100 },
    sustainabilityObjectives: [{ type: String, trim: true }],

    // ── Section 6: Regulatory Scope ─────────────────
    markets: [{ type: String, trim: true }], // EU, UK, USA, India, Other
    applicableRegulations: [{ type: String, trim: true }], // ESPR, CSRD, FTC-TEXTILE, UK-EPR

    // ── Section 7: Compliance Readiness ─────────────
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    assessmentStatus: { type: String, enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"], default: "IN_PROGRESS" },
    lastUpdated: { type: Date, default: Date.now },
    version: { type: Number, default: 1 },
  },
  {
    timestamps: true,
  }
);

const Assessment = model("Assessment", assessmentSchema);

export default Assessment;
