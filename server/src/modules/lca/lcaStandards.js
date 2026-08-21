/**
 * Centralized ISO 14040 / ISO 14044 Emission & Impact Factors Library for EasiTex LCA Engine.
 * All calculation assumptions and conversion factors are maintained here.
 */

export const EMISSION_FACTORS = {
  // Raw Material Fiber Carbon Factors (kg CO2e per kg fiber)
  MATERIALS: {
    "COTTON": 8.5,
    "GOTS COTTON": 3.8,
    "ORGANIC COTTON": 3.8,
    "POLYESTER": 6.4,
    "GRS POLYESTER": 2.1,
    "RECYCLED POLYESTER": 2.1,
    "LINEN": 4.5,
    "HEMP": 3.2,
    "VISCOSE": 5.2,
    "SILK": 18.0,
    "WOOL": 24.0,
    "NYLON": 7.8,
  },

  // Water Consumption Factors (Litres per kg fiber)
  WATER_FACTORS: {
    "COTTON": 2500,
    "GOTS COTTON": 1200,
    "ORGANIC COTTON": 1200,
    "POLYESTER": 150,
    "GRS POLYESTER": 80,
    "RECYCLED POLYESTER": 80,
    "LINEN": 600,
    "HEMP": 400,
    "VISCOSE": 800,
  },

  // Grid Electricity & Fuel Emission Factors (kg CO2e per unit)
  ENERGY: {
    "GRID_ELECTRICITY_KWH": 0.475, // kg CO2e / kWh (Global Average)
    "RENEWABLE_SOLAR_KWH": 0.045,  // kg CO2e / kWh
    "DIESEL_LITRE": 2.68,          // kg CO2e / Litre
    "NATURAL_GAS_M3": 1.95,       // kg CO2e / m3
  },

  // Transportation Emission Factors (kg CO2e per ton-km)
  TRANSPORT: {
    "TRUCK": 0.12,
    "RAIL": 0.035,
    "SHIP": 0.015,
    "AIR": 1.15,
  },

  // Packaging Emission Factors (kg CO2e per kg packaging)
  PACKAGING: {
    "PLASTIC": 3.2,
    "RECYCLABLE POLYBAG": 1.8,
    "CARDBOARD": 0.95,
    "PAPER": 0.85,
  },
};

export const ISO_THRESHOLDS = {
  IMPACT_LOW_CO2: 4.0,     // <= 4.0 kg CO2e per unit = LOW
  IMPACT_MEDIUM_CO2: 8.5,  // <= 8.5 kg CO2e per unit = MEDIUM
};
