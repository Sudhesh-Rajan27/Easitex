// ─────────────────────────────────────────────────
//  src/modules/lca/config/emissionFactors.js
//  Centralized emission factors & thresholds for LCA calculations
//  (ISO 14040 / ISO 14044 simplified methodology)
// ─────────────────────────────────────────────────

export const emissionFactors = {
  // Raw material emission factors (kg CO2e per kg of material)
  rawMaterials: {
    COTTON:             8.3,
    POLYESTER:          6.4,
    RECYCLED_POLYESTER: 2.1,
    WOOL:               15.2,
    SILK:               24.5,
    NYLON:              7.9,
    VISCOSE:            4.2,
    GENERAL_TEXTILE:    6.0,
  },

  // Electricity grid emission factors (kg CO2e per kWh) & energy conversion
  electricity: {
    GRID: 0.82,
    SOLAR: 0.05,
    WIND:  0.02,
    ENERGY_MJ_PER_KWH: 3.6, // 1 kWh = 3.6 Megajoules
  },

  // Transportation emission factors (kg CO2e per kg of cargo per km traveled)
  transportation: {
    ROAD_TRUCK:  0.00018,  // 0.18 g CO2e / kg-km
    SEA_SHIP:    0.000015, // 0.015 g CO2e / kg-km
    AIR_FREIGHT: 0.0011,   // 1.1 g CO2e / kg-km
    RAIL_TRAIN:  0.00004,  // 0.04 g CO2e / kg-km
  },

  // Packaging material emission factors (kg CO2e per kg of packaging)
  packaging: {
    PLASTIC:   2.5,
    PAPER:     1.1,
    CARDBOARD: 0.9,
    BIOPLASTIC: 1.5,
  },

  // Water impact multiplier
  water: {
    IMPACT_PER_LITRE: 1.0, // 1 Litre consumed = 1.0 Litre impact
  },

  // Rating thresholds for Total Impact Score (Total kg CO2e)
  impactThresholds: {
    LOW_MAX:    15.0, // <= 15 kg CO2e is LOW impact
    MEDIUM_MAX: 50.0, // <= 50 kg CO2e is MEDIUM impact
    // > 50 kg CO2e is HIGH impact
  },
};
