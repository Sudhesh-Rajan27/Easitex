import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  BarChart3,
  Cloud,
  Droplets,
  Zap,
  Package,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Bot,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Badge } from "../components/ui/Badge";
import { LCAReportsTable } from "../components/lca/LCAReportsTable";
import { LCAWizardStepper } from "../components/lca/LCAWizardStepper";
import { LCAKPISection } from "../components/lca/LCAKPISection";
import { LifecycleStageBreakdown } from "../components/lca/LifecycleStageBreakdown";
import { LCAComparisonTable } from "../components/lca/LCAComparisonTable";
import { LCAGeneratingModal } from "../components/lca/LCAGeneratingModal";
import { useLCAStore, type WizardStep } from "../context/useLCAStore";

export const LCACalculatorPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    reports,
    selectedReport,
    summaryMetrics,
    compareData,
    currentView,
    wizardStep,
    formData,
    isLoading,
    isGenerating,
    error,
    setView,
    setWizardStep,
    updateFormField,
    addRawMaterial,
    removeRawMaterial,
    addTransportStage,
    removeTransportStage,
    fetchReports,
    fetchReportById,
    calculateLCA,
    deleteReport,
    fetchComparison,
    resetForm,
  } = useLCAStore();

  // Temporary Material/Transport input states for Wizard
  const [newMatName, setNewMatName] = useState("ORGANIC COTTON");
  const [newMatPct, setNewMatPct] = useState(100);
  const [newMatOrigin, setNewMatOrigin] = useState("India");
  const [newMatDist, setNewMatDist] = useState(1200);
  const [newMatMode, setNewMatMode] = useState<"Truck" | "Rail" | "Ship" | "Air">("Truck");

  const [newTrFrom, setNewTrFrom] = useState("Mumbai Factory");
  const [newTrTo, setNewTrTo] = useState("Hamburg Port");
  const [newTrDist, setNewTrDist] = useState(6500);
  const [newTrMode, setNewTrMode] = useState<"Truck" | "Rail" | "Ship" | "Air">("Ship");

  useEffect(() => {
    fetchReports();
  }, []);

  // Material & EOL 100% Validation Helpers
  const totalMaterialPct = (formData.rawMaterials || []).reduce((s, m) => s + Number(m.percentage || 0), 0);
  const totalEolPct =
    Number(formData.landfillPercentage || 0) +
    Number(formData.incinerationPercentage || 0) +
    Number(formData.recyclingPercentage || 0);

  const handleStartWizard = () => {
    resetForm();
    setView("WIZARD");
  };

  const handleGenerateSubmit = async () => {
    // Form Validation Guard: ensure required fields are valid before API request
    if (!formData.productName || formData.productName.trim() === "") {
      updateFormField("productName", "Eco Apparel Product");
    }
    if (!formData.weight || formData.weight <= 0) {
      updateFormField("weight", 0.25);
    }
    if (!formData.rawMaterials || formData.rawMaterials.length === 0) {
      addRawMaterial({
        materialName: "ORGANIC COTTON",
        percentage: 100,
        originCountry: "India",
        transportDistance: 1200,
        transportMode: "Truck",
      });
    }

    const report = await calculateLCA();
    if (report) {
      setTimeout(() => {
        useLCAStore.setState({ isGenerating: false, currentView: "DETAIL" });
      }, 1500);
    }
  };

  // -------------------------------------------------------------
  // RENDER VIEW 1: LCA REPORTS DASHBOARD
  // -------------------------------------------------------------
  if (currentView === "DASHBOARD") {
    const totalCount = reports.length;
    const avgCarbon =
      totalCount > 0
        ? (reports.reduce((s, r) => s + (r.carbonFootprint || 0), 0) / totalCount).toFixed(2)
        : (summaryMetrics?.averageCarbonFootprint || 0).toFixed(2);
    const avgWater =
      totalCount > 0
        ? Math.round(reports.reduce((s, r) => s + (r.waterFootprint || 0), 0) / totalCount)
        : summaryMetrics?.averageWaterUsage || 0;
    const avgEnergy =
      totalCount > 0
        ? (reports.reduce((s, r) => s + (r.energyConsumption || 0), 0) / totalCount).toFixed(1)
        : (summaryMetrics?.averageEnergyUsage || 0).toFixed(1);

    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-dk)] pb-6">
          <div>
            <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
              ISO 14040 / 14044 Assessment Platform
            </span>
            <h1 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
              Life Cycle Assessment (LCA)
            </h1>
            <p className="text-xs text-[#5a6e5c] mt-1">
              Analyze and measure the environmental impact of your textile products.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="secondary"
              onClick={() => fetchComparison()}
              icon={<BarChart3 className="w-3.5 h-3.5" />}
            >
              Compare Reports
            </Button>
            <Button
              variant="primary"
              onClick={handleStartWizard}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Create New LCA Report
            </Button>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
            {error}
          </div>
        )}

        {/* DYNAMIC SUMMARY CARDS (Derived from User's Assessment & Saved Reports) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
                Avg Carbon Footprint
              </span>
              <Cloud className="w-5 h-5 text-[var(--gold)]" />
            </div>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
              {avgCarbon} <span className="text-sm font-normal">kg CO₂e</span>
            </span>
            <p className="text-[0.68rem] text-[#5a6e5c]">Across assessed textile SKUs</p>
          </Card>

          <Card className="p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
                Avg Water Usage
              </span>
              <Droplets className="w-5 h-5 text-blue-500" />
            </div>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
              {avgWater} <span className="text-sm font-normal">Liters</span>
            </span>
            <p className="text-[0.68rem] text-[#5a6e5c]">Average water footprint per unit</p>
          </Card>

          <Card className="p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
                Avg Energy Usage
              </span>
              <Zap className="w-5 h-5 text-amber-500" />
            </div>
            <span className="font-serif-display text-3xl font-bold text-[var(--ink)] block">
              {avgEnergy} <span className="text-sm font-normal">kWh</span>
            </span>
            <p className="text-[0.68rem] text-[#5a6e5c]">Cumulative thermal & electrical power</p>
          </Card>

          <Card className="p-6 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#5a6e5c]">
                Total Assessed
              </span>
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="font-serif-display text-3xl font-bold text-emerald-600 block">
              {totalCount}
            </span>
            <p className="text-[0.68rem] text-[#5a6e5c]">Verified product reports</p>
          </Card>
        </div>

        {/* REPORT TABLE */}
        <LCAReportsTable
          reports={reports}
          onView={(id) => fetchReportById(id)}
          onDelete={(id) => deleteReport(id)}
        />
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER VIEW 2: MULTI-STEP ASSESSMENT WIZARD
  // -------------------------------------------------------------
  if (currentView === "WIZARD") {
    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-6">
          <div>
            <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
              ISO 14040 / 14044 Assessment Wizard
            </span>
            <h1 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
              Create New LCA Report
            </h1>
          </div>
          <Button variant="ghost" onClick={() => setView("DASHBOARD")}>
            Cancel & Exit
          </Button>
        </div>

        {/* Stepper Bar */}
        <LCAWizardStepper currentStep={wizardStep} onStepClick={(s) => setWizardStep(s)} />

        <Card className="p-8 max-w-3xl mx-auto space-y-6 shadow-md border-[var(--border-dk)]">
          {/* STEP 1: PRODUCT INFORMATION */}
          {wizardStep === 1 && (
            <div className="space-y-5 animate-in fade-in">
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 1: Product Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Product Name *"
                  value={formData.productName || ""}
                  onChange={(e) => updateFormField("productName", e.target.value)}
                  placeholder="e.g. Organic Selvedge Cotton T-Shirt"
                />
                <Select
                  label="Product Category *"
                  value={formData.productCategory || "T-Shirts & Tops"}
                  onChange={(e) => updateFormField("productCategory", e.target.value)}
                  options={[
                    { label: "T-Shirts & Tops", value: "T-Shirts & Tops" },
                    { label: "Outerwear & Jackets", value: "Outerwear" },
                    { label: "Denim & Trousers", value: "Denim & Pants" },
                    { label: "Home & Bedding", value: "Home Textiles" },
                    { label: "Other Category", value: "Other Category" },
                  ]}
                />
                <Input
                  label="SKU / Article Number"
                  value={formData.sku || ""}
                  onChange={(e) => updateFormField("sku", e.target.value)}
                  placeholder="e.g. TSH-GOTS-001"
                />
                <Input
                  label="HSN Code (Harmonized System) *"
                  value={formData.hsnCode || ""}
                  onChange={(e) => updateFormField("hsnCode", e.target.value)}
                  placeholder="e.g. 6109.10"
                />
                <Input
                  label="Functional Unit"
                  value={formData.functionalUnit || ""}
                  onChange={(e) => updateFormField("functionalUnit", e.target.value)}
                  placeholder="e.g. 1 Cotton T-Shirt (250g)"
                />
                <Input
                  label="Product Weight (kg) *"
                  type="number"
                  step="0.01"
                  value={formData.weight || 0.25}
                  onChange={(e) => updateFormField("weight", parseFloat(e.target.value))}
                />
                <Select
                  label="Destination Country *"
                  value={formData.destinationCountry || "Germany"}
                  onChange={(e) => updateFormField("destinationCountry", e.target.value)}
                  options={[
                    { label: "Germany", value: "Germany" },
                    { label: "France", value: "France" },
                    { label: "USA", value: "USA" },
                    { label: "UK", value: "UK" },
                    { label: "India", value: "India" },
                    { label: "Other Country / Region", value: "Other Country / Region" },
                  ]}
                />
                <Select
                  label="System Boundary *"
                  value={formData.systemBoundary || "Cradle-to-Gate"}
                  onChange={(e) => updateFormField("systemBoundary", e.target.value as any)}
                  options={[
                    { label: "Cradle-to-Gate (Raw Material to Factory Gate)", value: "Cradle-to-Gate" },
                    { label: "Cradle-to-Grave (Raw Material to End-of-Life)", value: "Cradle-to-Grave" },
                    { label: "Gate-to-Gate (Factory Processing Only)", value: "Gate-to-Gate" },
                  ]}
                />
              </div>
            </div>
          )}

          {/* STEP 2: RAW MATERIALS */}
          {wizardStep === 2 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 2: Raw Material Composition</h3>
                <span className={`text-xs font-bold ${totalMaterialPct === 100 ? "text-emerald-600" : "text-amber-600"}`}>
                  Total Percentage: {totalMaterialPct}% / 100%
                </span>
              </div>

              {/* Add Material Row */}
              <div className="p-4 bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <Input label="Material" value={newMatName} onChange={(e) => setNewMatName(e.target.value)} />
                <Input label="Share (%)" type="number" value={newMatPct} onChange={(e) => setNewMatPct(parseFloat(e.target.value))} />
                <Input label="Origin Country" value={newMatOrigin} onChange={(e) => setNewMatOrigin(e.target.value)} />
                <Input label="Distance (km)" type="number" value={newMatDist} onChange={(e) => setNewMatDist(parseFloat(e.target.value))} />
                <Select
                  label="Transport Mode"
                  value={newMatMode}
                  onChange={(e) => setNewMatMode(e.target.value as any)}
                  options={[
                    { label: "Truck", value: "Truck" },
                    { label: "Ship", value: "Ship" },
                    { label: "Rail", value: "Rail" },
                    { label: "Air", value: "Air" },
                  ]}
                />
                <Button
                  variant="secondary"
                  className="w-full text-xs"
                  onClick={() => {
                    addRawMaterial({
                      materialName: newMatName,
                      percentage: newMatPct,
                      originCountry: newMatOrigin,
                      transportDistance: newMatDist,
                      transportMode: newMatMode,
                    });
                  }}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Material
                </Button>
              </div>

              {/* Materials Table */}
              <div className="space-y-2">
                {(formData.rawMaterials || []).map((m, idx) => (
                  <div key={idx} className="p-3 bg-white border border-[var(--border-dk)] rounded flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--ink)]">{m.materialName} ({m.percentage}%)</span>
                    <span className="text-[#5a6e5c]">{m.originCountry} • via {m.transportMode}</span>
                    <button onClick={() => removeRawMaterial(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: MANUFACTURING */}
          {wizardStep === 3 && (
            <div className="space-y-5 animate-in fade-in">
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 3: Manufacturing & Process Data</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Primary Energy Source"
                  value={formData.energySource || "Rooftop Solar PV & Grid"}
                  onChange={(e) => updateFormField("energySource", e.target.value)}
                  options={[
                    { label: "Rooftop Solar PV & Grid Electricity", value: "Rooftop Solar PV & Grid" },
                    { label: "Standard National Grid Electricity", value: "Standard Grid Electricity" },
                    { label: "100% Onsite Solar Energy", value: "100% Onsite Solar" },
                    { label: "Other Energy Source", value: "Other Energy Source" },
                  ]}
                />
                <Input
                  label="Electricity Consumption (kWh / unit)"
                  type="number"
                  step="0.1"
                  value={formData.electricityConsumption || 3.5}
                  onChange={(e) => updateFormField("electricityConsumption", parseFloat(e.target.value))}
                />
                <Input
                  label="Water Consumption (Liters / unit)"
                  type="number"
                  value={formData.waterConsumption || 320}
                  onChange={(e) => updateFormField("waterConsumption", parseFloat(e.target.value))}
                />
                <Input
                  label="Chemical Usage Formulation"
                  value={formData.chemicalUsage || "ZDHC Level 3 PFC-Free"}
                  onChange={(e) => updateFormField("chemicalUsage", e.target.value)}
                />
                <Input
                  label="Waste Generated (kg / unit)"
                  type="number"
                  step="0.01"
                  value={formData.wasteGenerated || 0.03}
                  onChange={(e) => updateFormField("wasteGenerated", parseFloat(e.target.value))}
                />
                <Input
                  label="Recycled Scrap Content (%)"
                  type="number"
                  value={formData.recycledMaterialPercentage || 20}
                  onChange={(e) => updateFormField("recycledMaterialPercentage", parseFloat(e.target.value))}
                />
              </div>
            </div>
          )}

          {/* STEP 4: TRANSPORTATION */}
          {wizardStep === 4 && (
            <div className="space-y-5 animate-in fade-in">
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 4: Logistics & Transport Stages</h3>
              <div className="p-4 bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                <Input label="From" value={newTrFrom} onChange={(e) => setNewTrFrom(e.target.value)} />
                <Input label="To" value={newTrTo} onChange={(e) => setNewTrTo(e.target.value)} />
                <Input label="Distance (km)" type="number" value={newTrDist} onChange={(e) => setNewTrDist(parseFloat(e.target.value))} />
                <Select
                  label="Mode"
                  value={newTrMode}
                  onChange={(e) => setNewTrMode(e.target.value as any)}
                  options={[
                    { label: "Ship", value: "Ship" },
                    { label: "Truck", value: "Truck" },
                    { label: "Rail", value: "Rail" },
                    { label: "Air", value: "Air" },
                  ]}
                />
                <Button
                  variant="secondary"
                  className="w-full text-xs"
                  onClick={() => addTransportStage({ from: newTrFrom, to: newTrTo, distance: newTrDist, transportMode: newTrMode })}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Stage
                </Button>
              </div>

              <div className="space-y-2">
                {(formData.transportation || []).map((t, idx) => (
                  <div key={idx} className="p-3 bg-white border border-[var(--border-dk)] rounded flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--ink)]">{t.from} → {t.to} ({t.distance} km)</span>
                    <span className="text-[#5a6e5c]">via {t.transportMode}</span>
                    <button onClick={() => removeTransportStage(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: PACKAGING */}
          {wizardStep === 5 && (
            <div className="space-y-5 animate-in fade-in">
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 5: Packaging Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Packaging Material"
                  value={formData.packagingMaterial || "RECYCLABLE POLYBAG"}
                  onChange={(e) => updateFormField("packagingMaterial", e.target.value)}
                  options={[
                    { label: "Recyclable Polybag", value: "RECYCLABLE POLYBAG" },
                    { label: "FSC Certified Cardboard Box", value: "CARDBOARD" },
                    { label: "100% Recycled Paper Sleeve", value: "PAPER" },
                    { label: "Other Packaging Material", value: "OTHER" },
                  ]}
                />
                <Input
                  label="Packaging Weight (kg)"
                  type="number"
                  step="0.001"
                  value={formData.packagingWeight || 0.02}
                  onChange={(e) => updateFormField("packagingWeight", parseFloat(e.target.value))}
                />
                <Input
                  label="Recycled Content (%)"
                  type="number"
                  value={formData.packagingRecycledContent || 50}
                  onChange={(e) => updateFormField("packagingRecycledContent", parseFloat(e.target.value))}
                />
              </div>
            </div>
          )}

          {/* STEP 6: END OF LIFE, UPCYCLABILITY & REPAIRABILITY */}
          {wizardStep === 6 && (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 6: End-of-Life, Upcyclability & Repairability</h3>
                <span className={`text-xs font-bold ${totalEolPct === 100 ? "text-emerald-600" : "text-amber-600"}`}>
                  Total EOL Disposition: {totalEolPct}% / 100%
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Recycling (%) *"
                  type="number"
                  value={formData.recyclingPercentage || 60}
                  onChange={(e) => updateFormField("recyclingPercentage", parseFloat(e.target.value))}
                />
                <Input
                  label="Incineration (%) *"
                  type="number"
                  value={formData.incinerationPercentage || 20}
                  onChange={(e) => updateFormField("incinerationPercentage", parseFloat(e.target.value))}
                />
                <Input
                  label="Landfill (%) *"
                  type="number"
                  value={formData.landfillPercentage || 20}
                  onChange={(e) => updateFormField("landfillPercentage", parseFloat(e.target.value))}
                />
              </div>

              <div className="pt-3 border-t border-[var(--border-dk)] grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Input
                    label="Upcyclable Waste Share (%) *"
                    type="number"
                    value={formData.upcyclablePercentage || 30}
                    onChange={(e) => updateFormField("upcyclablePercentage", parseFloat(e.target.value))}
                  />
                  <span className="text-[0.65rem] text-[#5a6e5c] block mt-1">Diverted for high-value upcycling</span>
                </div>
                <div>
                  <Input
                    label="Repairability Rating (1–10 Scale) *"
                    type="number"
                    min={1}
                    max={10}
                    value={formData.repairabilityRating || 8}
                    onChange={(e) => updateFormField("repairabilityRating", parseFloat(e.target.value))}
                  />
                  <span className="text-[0.65rem] text-[#5a6e5c] block mt-1">Design for disassembly & restitching</span>
                </div>
                <div>
                  <Input
                    label="Lifespan Extension (Years) *"
                    type="number"
                    value={formData.lifespanExtensionYears || 3}
                    onChange={(e) => updateFormField("lifespanExtensionYears", parseFloat(e.target.value))}
                  />
                  <span className="text-[0.65rem] text-[#5a6e5c] block mt-1">Extended product lifecycle</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: REVIEW & SUBMIT */}
          {wizardStep === 7 && (
            <div className="space-y-5 animate-in fade-in">
              <h3 className="font-serif-display text-xl text-[var(--ink)]">Step 7: Review & Finalize LCA Assessment</h3>

              <div className="p-4 bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r)] space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-2">
                  <strong className="text-[var(--ink)] text-sm">{formData.productName || "Unnamed Product"}</strong>
                  <Badge variant="info">{formData.productCategory}</Badge>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[#5a6e5c]">
                  <div>Functional Unit: <strong>{formData.functionalUnit}</strong></div>
                  <div>Weight: <strong>{formData.weight} kg</strong></div>
                  <div>System Boundary: <strong>{formData.systemBoundary}</strong></div>
                  <div>Electricity: <strong>{formData.electricityConsumption} kWh</strong></div>
                  <div>Water Usage: <strong>{formData.waterConsumption} L</strong></div>
                  <div>Upcyclable Share: <strong>{formData.upcyclablePercentage || 30}%</strong></div>
                  <div>Repairability Index: <strong>{formData.repairabilityRating || 8} / 10</strong></div>
                  <div>Lifespan Extension: <strong>+{formData.lifespanExtensionYears || 3} Years</strong></div>
                  <div>Materials: <strong>{(formData.rawMaterials || []).map((m) => `${m.materialName} (${m.percentage}%)`).join(", ")}</strong></div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--border-dk)]">
            <Button
              variant="ghost"
              disabled={wizardStep === 1}
              onClick={() => setWizardStep((wizardStep - 1) as WizardStep)}
              icon={<ArrowLeft className="w-4 h-4" />}
            >
              Previous
            </Button>

            {wizardStep < 7 ? (
              <Button
                variant="primary"
                onClick={() => setWizardStep((wizardStep + 1) as WizardStep)}
                icon={<ArrowRight className="w-4 h-4" />}
              >
                Next Step
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleGenerateSubmit}
                isLoading={isLoading}
                icon={<Sparkles className="w-4 h-4" />}
              >
                Calculate & Generate Report
              </Button>
            )}
          </div>
        </Card>

        {/* Loading Modal */}
        <LCAGeneratingModal isOpen={isGenerating} />
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER VIEW 3: LCA REPORT DETAILS VIEW
  // -------------------------------------------------------------
  if (currentView === "DETAIL" && selectedReport) {
    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-dk)] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
                ISO 14040 Verification Report
              </span>
              <Badge variant={selectedReport.impactScore === "HIGH" ? "danger" : selectedReport.impactScore === "MEDIUM" ? "warning" : "success"}>
                {selectedReport.impactScore} IMPACT
              </Badge>
            </div>
            <h1 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
              {selectedReport.productName}
            </h1>
            <p className="text-xs text-[#5a6e5c] mt-1">
              Functional Unit: {selectedReport.functionalUnit || "1 Unit"} • Boundary: {selectedReport.systemBoundary}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={() => setView("DASHBOARD")} icon={<ArrowLeft className="w-3.5 h-3.5" />}>
              Back to Reports
            </Button>
            <Button variant="ghost" disabled icon={<BarChart3 className="w-3.5 h-3.5" />}>
              Download PDF (Coming Soon)
            </Button>
          </div>
        </div>

        {/* KPI CARDS */}
        <LCAKPISection report={selectedReport} />

        {/* LIFECYCLE BREAKDOWN */}
        <LifecycleStageBreakdown
          breakdown={selectedReport.breakdown}
          totalCarbon={selectedReport.carbonFootprint}
        />

        {/* UPCYCLABILITY & REPAIRABILITY CARD */}
        <Card className="p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
            <div>
              <span className="text-[0.65rem] font-bold tracking-widest uppercase text-[var(--gold)] block">
                Ecodesign & Circular Economy Performance
              </span>
              <h3 className="font-serif-display text-lg text-[var(--ink)]">Upcyclability & Repairability Parameters</h3>
            </div>
            <Badge variant="success">Circular Design Verified</Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-[var(--r)]">
              <span className="text-[0.65rem] font-bold text-emerald-800 uppercase block">Upcyclable Waste Share</span>
              <span className="font-serif-display text-2xl font-bold text-emerald-700 block mt-1">
                {selectedReport.upcyclablePercentage || 30}%
              </span>
              <p className="text-[0.68rem] text-[#5a6e5c] mt-0.5">Diverted production scrap</p>
            </div>

            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-[var(--r)]">
              <span className="text-[0.65rem] font-bold text-amber-800 uppercase block">Repairability Rating</span>
              <span className="font-serif-display text-2xl font-bold text-amber-700 block mt-1">
                {selectedReport.repairabilityRating || 8} / 10
              </span>
              <p className="text-[0.68rem] text-[#5a6e5c] mt-0.5">Disassembly & restitching index</p>
            </div>

            <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-[var(--r)]">
              <span className="text-[0.65rem] font-bold text-blue-800 uppercase block">Lifespan Extension</span>
              <span className="font-serif-display text-2xl font-bold text-blue-700 block mt-1">
                +{selectedReport.lifespanExtensionYears || 3} Years
              </span>
              <p className="text-[0.68rem] text-[#5a6e5c] mt-0.5">Extended product lifecycle</p>
            </div>
          </div>
        </Card>

        {/* RAW MATERIAL BREAKDOWN TABLE */}
        <Card className="p-6 space-y-4 shadow-xs">
          <h3 className="font-serif-display text-lg text-[var(--ink)]">Raw Material & Supply Chain Composition</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--cream)] border-b border-[var(--border-dk)] font-bold text-[var(--ink)]">
                  <th className="p-3">Material Name</th>
                  <th className="p-3">Composition (%)</th>
                  <th className="p-3">Country of Origin</th>
                  <th className="p-3">Transport Distance</th>
                  <th className="p-3">Transport Mode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)]">
                {(selectedReport.rawMaterials || []).map((m, idx) => (
                  <tr key={idx}>
                    <td className="p-3 font-bold text-[var(--ink)]">{m.materialName}</td>
                    <td className="p-3 font-semibold text-[var(--gold)]">{m.percentage}%</td>
                    <td className="p-3 text-[#5a6e5c]">{m.originCountry}</td>
                    <td className="p-3 text-[#5a6e5c]">{m.transportDistance || 500} km</td>
                    <td className="p-3 font-medium text-[var(--ink)]">{m.transportMode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* IMPROVEMENT OPPORTUNITIES */}
        <Card className="p-6 space-y-4 shadow-xs">
          <h3 className="font-serif-display text-lg text-[var(--ink)]">Calculated Improvement Opportunities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(selectedReport.improvementOpportunities || []).map((rec, idx) => (
              <div key={idx} className="p-4 bg-amber-50/60 border border-amber-200 rounded-[var(--r)] flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[var(--gold)] shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <span className="font-bold text-[var(--ink)] block">Recommendation #{idx + 1}</span>
                  <p className="text-[#5a6e5c] leading-relaxed">{rec}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* AI ASSISTANT BANNER */}
        <div className="p-8 bg-gradient-to-r from-[var(--ink)] via-[#192b1b] to-[var(--ink)] text-[var(--parchment)] rounded-[var(--r-lg)] border border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-[var(--gold)]/20 border border-[var(--gold)]/40 text-[var(--gold-lt)] flex items-center justify-center shrink-0 shadow-md">
              <Bot className="w-7 h-7 text-[var(--gold)]" />
            </div>
            <div>
              <span className="text-[0.65rem] font-bold tracking-widest uppercase text-[var(--gold)] block mb-0.5 font-sans-ui">
                LCA Scenario Simulation
              </span>
              <h3 className="font-serif-display text-xl text-[var(--parchment)] font-bold">
                Need help understanding this report?
              </h3>
              <p className="text-xs text-[var(--sage-lt)] mt-1 max-w-xl leading-relaxed font-sans-ui">
                Ask the AI Assistant to explain your carbon footprint breakdown or simulate scenarios like <em className="text-[var(--gold-lt)] font-medium">"What if I switch 50% cotton to recycled polyester?"</em>
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            className="shrink-0 text-xs font-bold !bg-[var(--gold)] !text-[var(--ink)] hover:!bg-[var(--gold-lt)] shadow-md cursor-pointer z-10 whitespace-nowrap"
            onClick={() => navigate("/ai-assistant")}
            icon={<ArrowRight className="w-4 h-4" />}
          >
            Open AI Assistant
          </Button>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER VIEW 4: COMPARE REPORTS VIEW
  // -------------------------------------------------------------
  if (currentView === "COMPARE") {
    return (
      <div className="animate-in fade-in duration-200">
        <LCAComparisonTable reports={compareData} onBack={() => setView("DASHBOARD")} />
      </div>
    );
  }

  return <LCAGeneratingModal isOpen={isGenerating} />;
};
