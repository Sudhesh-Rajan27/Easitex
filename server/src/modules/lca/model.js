import mongoose from "mongoose";

const { Schema, model } = mongoose;

const rawMaterialItemSchema = new Schema(
  {
    materialName: { type: String, required: true, trim: true },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    originCountry: { type: String, trim: true, default: "India" },
    transportDistance: { type: Number, default: 0, min: 0 },
    transportMode: { type: String, enum: ["Truck", "Rail", "Ship", "Air"], default: "Truck" },
  },
  { _id: false }
);

const transportStageSchema = new Schema(
  {
    from: { type: String, trim: true, default: "Factory" },
    to: { type: String, trim: true, default: "Port / Distribution Center" },
    distance: { type: Number, required: true, min: 0 },
    transportMode: { type: String, enum: ["Truck", "Rail", "Ship", "Air"], default: "Truck" },
  },
  { _id: false }
);

const stageBreakdownSchema = new Schema(
  {
    carbon: { type: Number, default: 0 },
    water: { type: Number, default: 0 },
    energy: { type: Number, default: 0 },
  },
  { _id: false }
);

const lcaReportSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required."],
    },
    assessmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assessment",
      default: null,
    },

    // Basic Product Information
    productName: { type: String, required: [true, "Product name is required."], trim: true },
    productCategory: { type: String, required: [true, "Product category is required."], trim: true },
    sku: { type: String, trim: true, default: null },

    // Functional Unit & Boundary
    functionalUnit: { type: String, default: "1 Apparel Unit", trim: true },
    weight: { type: Number, required: [true, "Product weight is required."], min: 0.001 }, // in kg
    unit: { type: String, default: "kg", trim: true },
    systemBoundary: {
      type: String,
      enum: ["Cradle-to-Gate", "Cradle-to-Grave", "Gate-to-Gate"],
      default: "Cradle-to-Gate",
    },

    // Raw Materials & Manufacturing
    rawMaterials: [rawMaterialItemSchema],
    energySource: { type: String, default: "Grid Electricity", trim: true },
    electricityConsumption: { type: Number, default: 0, min: 0 }, // kWh
    fuelConsumption: { type: Number, default: 0, min: 0 }, // Litres
    waterConsumption: { type: Number, default: 0, min: 0 }, // Litres
    chemicalUsage: { type: String, default: "Standard", trim: true },
    wasteGenerated: { type: Number, default: 0, min: 0 }, // kg
    recycledMaterialPercentage: { type: Number, default: 0, min: 0, max: 100 },

    // Transportation & Packaging
    transportation: [transportStageSchema],
    packagingMaterial: { type: String, default: "Recyclable Polybag", trim: true },
    packagingWeight: { type: Number, default: 0.02, min: 0 }, // kg
    packagingRecyclable: { type: Boolean, default: true },
    packagingRecycledContent: { type: Number, default: 50, min: 0, max: 100 },

    // End of Life, Upcyclability & Repairability
    endOfLifeRecyclable: { type: Boolean, default: true },
    landfillPercentage: { type: Number, default: 30, min: 0, max: 100 },
    incinerationPercentage: { type: Number, default: 20, min: 0, max: 100 },
    recyclingPercentage: { type: Number, default: 50, min: 0, max: 100 },
    upcyclablePercentage: { type: Number, default: 25, min: 0, max: 100 },
    repairabilityRating: { type: Number, default: 8, min: 1, max: 10 },
    lifespanExtensionYears: { type: Number, default: 3, min: 0 },

    // Environmental Impact Results (ISO 14040/14044 Output)
    carbonFootprint: { type: Number, required: true }, // kg CO2e
    waterFootprint: { type: Number, required: true }, // Litres
    energyConsumption: { type: Number, required: true }, // kWh / MJ
    wasteGeneration: { type: Number, required: true }, // kg
    impactScore: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },

    // Lifecycle Stage Breakdown
    breakdown: {
      rawMaterials: stageBreakdownSchema,
      manufacturing: stageBreakdownSchema,
      transportation: stageBreakdownSchema,
      packaging: stageBreakdownSchema,
      endOfLife: stageBreakdownSchema,
    },

    // Improvement Recommendations
    improvementOpportunities: [{ type: String }],
  },
  {
    timestamps: true,
    collection: "lca_reports",
  }
);

lcaReportSchema.index({ userId: 1, createdAt: -1 });

const LCAReport = model("LCAReport", lcaReportSchema);

export default LCAReport;
