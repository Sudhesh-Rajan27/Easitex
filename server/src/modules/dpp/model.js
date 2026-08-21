import mongoose from "mongoose";

const { Schema, model } = mongoose;

const materialSchema = new Schema(
  {
    materialName: { type: String, required: true, trim: true },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    originCountry: { type: String, trim: true, default: "India" },
    recycledContent: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const supplierSchema = new Schema(
  {
    supplierName: { type: String, required: true, trim: true },
    country: { type: String, trim: true, default: "India" },
    materialSupplied: { type: String, trim: true, default: "Yarn / Fabric" },
    certified: { type: Boolean, default: true },
    traceabilityLevel: {
      type: String,
      enum: ["FULL", "PARTIAL", "UNKNOWN"],
      default: "FULL",
    },
  },
  { _id: false }
);

const certSchema = new Schema(
  {
    certificateName: { type: String, required: true, trim: true },
    certificateNumber: { type: String, trim: true, default: "N/A" },
    issuedBy: { type: String, trim: true, default: "Auditor" },
    expiryDate: { type: Date, default: null },
    status: { type: String, enum: ["ACTIVE", "EXPIRED", "PENDING"], default: "ACTIVE" },
  },
  { _id: false }
);

const digitalProductPassportSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      default: null,
    },
    lcaReportId: {
      type: Schema.Types.ObjectId,
      ref: "LCAReport",
      default: null,
    },
    dashboardId: {
      type: Schema.Types.ObjectId,
      ref: "ComplianceDashboard",
      default: null,
    },

    passportNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    version: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["ACTIVE", "ARCHIVED", "DRAFT"],
      default: "ACTIVE",
    },

    // Product Identity
    productName: { type: String, required: true, trim: true },
    sku: { type: String, trim: true, default: "" },
    gtin: { type: String, trim: true, default: "" },
    category: { type: String, required: true, trim: true },
    brand: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    productImage: { type: String, default: "" },
    countryOfOrigin: { type: String, trim: true, default: "India" },

    // Manufacturer Information
    companyName: { type: String, required: true, trim: true },
    manufacturerAddress: { type: String, trim: true, default: "" },
    contactEmail: { type: String, trim: true, default: "" },
    website: { type: String, trim: true, default: "" },

    // Material Composition & Manufacturing
    materials: [materialSchema],
    manufacturingFacility: { type: String, trim: true, default: "Facility #1" },
    productionDate: { type: Date, default: Date.now },
    manufacturingProcesses: [{ type: String }],
    batchNumber: { type: String, required: true, trim: true },

    // Supply Chain & Traceability
    suppliers: [supplierSchema],

    // Sustainability Information (Auto-populated from LCA Report)
    carbonFootprint: { type: Number, default: 0 },
    waterFootprint: { type: Number, default: 0 },
    energyConsumption: { type: Number, default: 0 },
    wasteGeneration: { type: Number, default: 0 },
    impactRating: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },

    // Certifications
    certifications: [certSchema],

    // Compliance Information (Auto-populated from Compliance Dashboard)
    applicableRegulations: [{ type: Schema.Types.Mixed }],
    overallComplianceScore: { type: Number, default: 85 },
    complianceStatus: { type: String, default: "COMPLIANT" },

    // Circularity
    repairable: { type: Boolean, default: true },
    recyclable: { type: Boolean, default: true },
    recycledContent: { type: Number, default: 20 },
    reuseInstructions: { type: String, default: "Wash at 30°C and air dry to prolong garment life." },
    disposalInstructions: { type: String, default: "Deposit at certified textile recycling points." },

    // QR Code Metadata
    qrCode: { type: String, default: "" }, // Base64 data URI or image URL
    publicUrl: { type: String, default: "" },
  },
  {
    timestamps: true,
    collection: "digital_product_passports",
  }
);

digitalProductPassportSchema.index({ userId: 1, createdAt: -1 });

const DigitalProductPassport = model(
  "DigitalProductPassport",
  digitalProductPassportSchema
);

export default DigitalProductPassport;
