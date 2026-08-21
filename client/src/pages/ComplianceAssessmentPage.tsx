import React, { useEffect, useState } from "react";
import { ShieldCheck, ArrowRight, Sparkles, Clock, Award } from "lucide-react";
import { SectionHeader } from "../components/ui/CommonUI";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Button } from "../components/ui/Button";
import { Chip, Badge } from "../components/ui/Badge";
import { AssessmentStepper } from "../components/assessment/AssessmentStepper";
import { AssessmentSummaryPanel } from "../components/assessment/AssessmentSummaryPanel";
import { CertificationCard } from "../components/assessment/CertificationCard";
import { GeneratingProfileModal } from "../components/assessment/GeneratingProfileModal";
import { useAssessmentStore } from "../context/useAssessmentStore";
import type { WizardStep } from "../context/useAssessmentStore";
import { calculateCompletionPercentage, calculateSustainabilityScore } from "../services/assessmentService";

export const ComplianceAssessmentPage: React.FC = () => {
  const {
    data,
    step,
    setStep,
    updateField,
    addCertification,
    removeCertification,
    loadAssessment,
    submitAssessment,
    isLoading,
    isGenerating,
    error,
  } = useAssessmentStore();

  const [formError, setFormError] = useState("");

  useEffect(() => {
    loadAssessment();
  }, []);

  const { completionPercentage } = calculateCompletionPercentage(data);
  const sustainabilityScore = calculateSustainabilityScore(data);

  // Helper for toggle multi-select chips
  const toggleArrayItem = (field: keyof typeof data, item: string) => {
    const current = (data[field] as string[]) || [];
    if (current.includes(item)) {
      updateField(field, current.filter((i) => i !== item) as any);
    } else {
      updateField(field, [...current, item] as any);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (step === 1 && !data.companyName) {
      setFormError("Please enter your Company Name.");
      return;
    }

    if (step < 6) {
      setStep((step + 1) as WizardStep);
    }
  };

  const handleFinalSubmit = async () => {
    setFormError("");
    try {
      await submitAssessment();
    } catch (err: any) {
      setFormError(err.message || "Failed to submit assessment.");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <SectionHeader
        kicker="Guided Onboarding Wizard"
        title="Company Compliance Assessment"
        description="Complete your enterprise sustainability profile to unlock personalized regulatory compliance insights and AI guidance."
      />

      {error && (
        <div className="p-4 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
          {error}
        </div>
      )}

      {/* STEP 0: WELCOME SCREEN */}
      {step === 0 && (
        <Card className="p-8 max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-[var(--gold)] flex items-center justify-center shadow-md">
              <Sparkles className="w-8 h-8" />
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[var(--r-lg)] flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Current Sustainability Score
                </span>
                <span className="font-serif-display text-lg font-bold text-emerald-900">
                  {sustainabilityScore} / 100
                </span>
              </div>
            </div>
          </div>

          <div>
            <span className="text-[0.68rem] font-bold tracking-widest uppercase text-[var(--gold)]">
              Enterprise Baseline Assessment
            </span>
            <h2 className="font-serif-display text-3xl text-[var(--ink)] mt-1">
              Welcome to the EasiTex Compliance Assessment
            </h2>
            <p className="text-sm text-[#5a6e5c] mt-2 leading-relaxed">
              This guided assessment collects your manufacturing, HSN codes, Textile-to-Textile (T2T) recycling ratios, energy, and export market details. Your answers will immediately calculate your <strong>Composite Sustainability Score (0–100)</strong>, <strong>Compliance Dashboard</strong>, and <strong>LCA Calculator</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] flex items-center gap-3">
              <Clock className="w-5 h-5 text-[var(--sage)] shrink-0" />
              <div className="text-xs">
                <span className="font-semibold block text-[var(--ink)]">Estimated Time</span>
                <span className="text-[#5a6e5c]">~8 minutes</span>
              </div>
            </div>
            <div className="p-4 bg-[var(--cream)] rounded-[var(--r)] border border-[var(--border-dk)] flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs">
                <span className="font-semibold block text-[var(--ink)]">AI Context</span>
                <span className="text-[#5a6e5c]">Powers Compliance Guidance</span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <Button
              variant="primary"
              className="flex-1 text-base"
              onClick={() => setStep(1)}
              icon={<ArrowRight className="w-5 h-5" />}
            >
              Start Compliance Assessment →
            </Button>
          </div>
        </Card>
      )}

      {/* STEPS 1 to 6 WIZARD LAYOUT */}
      {step >= 1 && step <= 6 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Form Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <AssessmentStepper currentStep={step} onSelectStep={setStep} />

            {formError && (
              <div className="p-3 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
                {formError}
              </div>
            )}

            {/* STEP 1: Company Information */}
            {step === 1 && (
              <form onSubmit={handleNextStep}>
                <Card title="1. Company Information" subtitle="Basic enterprise profile and corporate structure">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Company Name"
                        required
                        value={data.companyName}
                        onChange={(e) => updateField("companyName", e.target.value)}
                        placeholder="BioFab Europe Gmbh"
                      />
                      <Input
                        label="Primary Product HSN Code"
                        value={data.hsnCode || ""}
                        onChange={(e) => updateField("hsnCode", e.target.value)}
                        placeholder="e.g. 6109.10 (Cotton T-Shirts)"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Select
                        label="Industry Sector"
                        value={data.industry}
                        onChange={(e) => updateField("industry", e.target.value)}
                        options={[
                          { label: "Sustainable Textiles & Apparel", value: "Sustainable Textiles & Apparel" },
                          { label: "Spinning & Weaving Mill", value: "Spinning & Weaving Mill" },
                          { label: "Dyeing & Wet Processing Facility", value: "Dyeing & Wet Processing Facility" },
                          { label: "Garment Exporting House", value: "Garment Exporting House" },
                          { label: "Retail Fashion Brand", value: "Retail Fashion Brand" },
                          { label: "Other Industry Sector", value: "Other Industry Sector" },
                        ]}
                      />

                      <Select
                        label="Business Type"
                        value={data.businessType}
                        onChange={(e) => updateField("businessType", e.target.value)}
                        options={[
                          { label: "Manufacturer & Exporter", value: "Manufacturer & Exporter" },
                          { label: "Direct Garment Factory", value: "Direct Garment Factory" },
                          { label: "Original Equipment Manufacturer (OEM)", value: "OEM" },
                          { label: "Brand / Retailer", value: "Brand / Retailer" },
                          { label: "Other Business Model", value: "Other Business Model" },
                        ]}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Select
                        label="Country"
                        value={data.country}
                        onChange={(e) => updateField("country", e.target.value)}
                        options={[
                          { label: "Germany", value: "Germany" },
                          { label: "France", value: "France" },
                          { label: "India", value: "India" },
                          { label: "United Kingdom", value: "United Kingdom" },
                          { label: "United States", value: "United States" },
                          { label: "Portugal", value: "Portugal" },
                          { label: "Other Country", value: "Other Country" },
                        ]}
                      />

                      <Input
                        label="Headquarters Location"
                        required
                        value={data.headquarters}
                        onChange={(e) => updateField("headquarters", e.target.value)}
                        placeholder="Berlin, Germany"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Input
                        label="Year Established"
                        type="number"
                        value={data.yearEstablished}
                        onChange={(e) => updateField("yearEstablished", Number(e.target.value))}
                      />

                      <Input
                        label="Employee Count"
                        type="number"
                        required
                        value={data.employeeCount}
                        onChange={(e) => updateField("employeeCount", Number(e.target.value))}
                      />

                      <Input
                        label="Annual Revenue"
                        value={data.annualRevenue || ""}
                        onChange={(e) => updateField("annualRevenue", e.target.value)}
                        placeholder="€10M - €25M"
                      />
                    </div>

                    <Input
                      label="Website URL"
                      type="url"
                      value={data.website || ""}
                      onChange={(e) => updateField("website", e.target.value)}
                      placeholder="https://company.com"
                    />
                  </div>

                  <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                    <Button type="button" variant="secondary" onClick={() => setStep(0)}>
                      Back to Intro
                    </Button>
                    <Button type="submit" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Next: Manufacturing →
                    </Button>
                  </div>
                </Card>
              </form>
            )}

            {/* STEP 2: Manufacturing Information */}
            {step === 2 && (
              <form onSubmit={handleNextStep}>
                <Card title="2. Manufacturing & Supply Chain" subtitle="Facilities, products, raw materials, and processes">
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Number of Manufacturing Facilities"
                        type="number"
                        value={data.manufacturingFacilities}
                        onChange={(e) => updateField("manufacturingFacilities", Number(e.target.value))}
                      />
                      <Input
                        label="Annual Production Volume"
                        value={data.productionVolume || ""}
                        onChange={(e) => updateField("productionVolume", e.target.value)}
                        placeholder="250,000 units/year"
                      />
                    </div>

                    {/* Textile-to-Textile (T2T) Recycling Parameters */}
                    <div className="p-4 bg-emerald-50/50 border border-emerald-200 rounded-[var(--r-lg)] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                          Textile-to-Textile (T2T) Circular Recycling Ratio
                        </span>
                        <Badge variant="success">Closed-Loop Fiber</Badge>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                            Post-Industrial T2T Waste Recycling (%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={data.postIndustrialT2TPercentage || 25}
                            onChange={(e) => updateField("postIndustrialT2TPercentage", Number(e.target.value))}
                            className="w-full accent-emerald-700 cursor-pointer"
                          />
                          <span className="text-xs font-bold text-emerald-800">
                            {data.postIndustrialT2TPercentage || 25}% Fiber Scrap Recycled
                          </span>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                            Post-Consumer T2T Garment Recycling (%)
                          </label>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={data.postConsumerT2TPercentage || 45}
                            onChange={(e) => updateField("postConsumerT2TPercentage", Number(e.target.value))}
                            className="w-full accent-emerald-700 cursor-pointer"
                          />
                          <span className="text-xs font-bold text-emerald-800">
                            {data.postConsumerT2TPercentage || 45}% Used Garments Recycled
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Manufacturing Processes Chips */}
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] block mb-2">
                        Manufacturing Processes (Select all that apply)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["Spinning", "Knitting", "Weaving", "Dyeing", "Printing", "Finishing", "Garment Assembly", "Other Process"].map(
                          (proc) => (
                            <Chip
                              key={proc}
                              label={proc}
                              active={data.manufacturingProcesses.includes(proc)}
                              onClick={() => toggleArrayItem("manufacturingProcesses", proc)}
                            />
                          )
                        )}
                      </div>
                    </div>

                    {/* Export Markets Chips */}
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] block mb-2">
                        Target Export Destinations / Markets
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["EU", "USA", "UK", "India", "Canada", "Japan", "Australia", "Other Destination"].map((dest) => (
                          <Chip
                            key={dest}
                            label={dest}
                            active={data.exportCountries.includes(dest) || data.markets.includes(dest)}
                            onClick={() => {
                              toggleArrayItem("exportCountries", dest);
                              toggleArrayItem("markets", dest);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Raw Materials Chips */}
                    <div>
                      <label className="text-xs font-bold uppercase tracking-wider text-[#5a6e5c] block mb-2">
                        Primary Raw Material Fibers
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {["GOTS Organic Cotton", "GRS Recycled Polyester", "Linen", "Hemp", "Virgin Cotton", "Viscose", "Other Fiber"].map(
                          (mat) => (
                            <Chip
                              key={mat}
                              label={mat}
                              active={data.rawMaterials.includes(mat)}
                              onClick={() => toggleArrayItem("rawMaterials", mat)}
                            />
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                    <Button type="button" variant="secondary" onClick={() => setStep(1)}>
                      ← Back
                    </Button>
                    <Button type="submit" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Next: Environmental →
                    </Button>
                  </div>
                </Card>
              </form>
            )}

            {/* STEP 3: Environmental Practices */}
            {step === 3 && (
              <form onSubmit={handleNextStep}>
                <Card title="3. Environmental Practices" subtitle="Energy, water, waste, and chemical management">
                  <div className="space-y-6">
                    <Input
                      label="Primary Energy Source"
                      value={data.primaryEnergySource}
                      onChange={(e) => updateField("primaryEnergySource", e.target.value)}
                      placeholder="Rooftop Solar PV & Grid Power"
                    />

                    {/* Renewable Energy Percentage Slider */}
                    <div className="p-4 bg-[var(--cream)] rounded-[var(--r-lg)] border border-[var(--border-dk)] space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold uppercase tracking-wider text-[var(--ink)]">
                          Renewable Energy Share (%)
                        </span>
                        <span className="font-serif-display text-lg text-[var(--gold)] font-bold">
                          {data.renewableEnergyPercentage}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={data.renewableEnergyPercentage}
                        onChange={(e) => updateField("renewableEnergyPercentage", Number(e.target.value))}
                        className="w-full accent-[var(--gold)] cursor-pointer"
                      />
                      <p className="text-[0.68rem] text-[#5a6e5c]">
                        Higher renewable energy percentage directly increases your ESPR & CSRD compliance score.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Water Management System"
                        value={data.waterManagement || ""}
                        onChange={(e) => updateField("waterManagement", e.target.value)}
                        placeholder="Closed-Loop Reverse Osmosis System"
                      />

                      <Input
                        label="Waste Management Policy"
                        value={data.wasteManagement || ""}
                        onChange={(e) => updateField("wasteManagement", e.target.value)}
                        placeholder="Zero Fabric Scrap to Landfill"
                      />
                    </div>

                    <Input
                      label="Chemical Management Standard"
                      value={data.chemicalManagement || ""}
                      onChange={(e) => updateField("chemicalManagement", e.target.value)}
                      placeholder="ZDHC Level 3 Compliant / PFC-Free Dyes"
                    />
                  </div>

                  <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                    <Button type="button" variant="secondary" onClick={() => setStep(2)}>
                      ← Back
                    </Button>
                    <Button type="submit" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Next: Certifications →
                    </Button>
                  </div>
                </Card>
              </form>
            )}

            {/* STEP 4: Certifications */}
            {step === 4 && (
              <form onSubmit={handleNextStep}>
                <Card title="4. Enterprise Certifications" subtitle="Manage certified standards (GOTS, OEKO-TEX, GRS, ISO)">
                  <CertificationCard
                    certifications={data.certificationsList}
                    onAdd={addCertification}
                    onRemove={removeCertification}
                  />

                  <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                    <Button type="button" variant="secondary" onClick={() => setStep(3)}>
                      ← Back
                    </Button>
                    <Button type="submit" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Next: Goals →
                    </Button>
                  </div>
                </Card>
              </form>
            )}

            {/* STEP 5: Sustainability Goals */}
            {step === 5 && (
              <form onSubmit={handleNextStep}>
                <Card title="5. Sustainability Goals" subtitle="Target dates and long-term decarbonization objectives">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        label="Carbon Neutral Target Year"
                        type="number"
                        value={data.carbonNeutralTarget}
                        onChange={(e) => updateField("carbonNeutralTarget", Number(e.target.value))}
                      />

                      <Input
                        label="Renewable Energy Goal (%)"
                        type="number"
                        value={data.renewableEnergyGoal}
                        onChange={(e) => updateField("renewableEnergyGoal", Number(e.target.value))}
                      />
                    </div>

                    <Input
                      label="Water Reduction Goal"
                      value={data.waterReductionGoal || ""}
                      onChange={(e) => updateField("waterReductionGoal", e.target.value)}
                      placeholder="30% reduction by 2027"
                    />

                    <Input
                      label="Waste Reduction Goal"
                      value={data.wasteReductionGoal || ""}
                      onChange={(e) => updateField("wasteReductionGoal", e.target.value)}
                      placeholder="Zero waste to landfill by 2026"
                    />
                  </div>

                  <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                    <Button type="button" variant="secondary" onClick={() => setStep(4)}>
                      ← Back
                    </Button>
                    <Button type="submit" variant="primary" icon={<ArrowRight className="w-4 h-4" />}>
                      Review Assessment →
                    </Button>
                  </div>
                </Card>
              </form>
            )}

            {/* STEP 6: Review Summary */}
            {step === 6 && (
              <Card title="6. Final Assessment Review" subtitle="Review your enterprise details before generating your Compliance Profile">
                <div className="space-y-6 divide-y divide-[var(--border-dk)]">
                  {/* Section 1 Review */}
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-semibold text-sm text-[var(--ink)]">Company Profile</h4>
                      <Button variant="ghost" className="!py-1 !px-2 text-xs" onClick={() => setStep(1)}>
                        Edit
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 text-xs text-[#5a6e5c] gap-2">
                      <p>Company: <strong>{data.companyName}</strong></p>
                      <p>Industry: <strong>{data.industry}</strong></p>
                      <p>Country: <strong>{data.country}</strong></p>
                      <p>Employees: <strong>{data.employeeCount}</strong></p>
                    </div>
                  </div>

                  {/* Section 2 Review */}
                  <div className="pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-semibold text-sm text-[var(--ink)]">Manufacturing</h4>
                      <Button variant="ghost" className="!py-1 !px-2 text-xs" onClick={() => setStep(2)}>
                        Edit
                      </Button>
                    </div>
                    <div className="text-xs text-[#5a6e5c] space-y-1">
                      <p>Processes: <strong>{data.manufacturingProcesses.join(", ") || "None"}</strong></p>
                      <p>Export Markets: <strong>{data.exportCountries.join(", ") || "None"}</strong></p>
                    </div>
                  </div>

                  {/* Section 3 Review */}
                  <div className="pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-semibold text-sm text-[var(--ink)]">Environmental Practices</h4>
                      <Button variant="ghost" className="!py-1 !px-2 text-xs" onClick={() => setStep(3)}>
                        Edit
                      </Button>
                    </div>
                    <div className="text-xs text-[#5a6e5c] space-y-1">
                      <p>Renewable Energy Share: <strong>{data.renewableEnergyPercentage}%</strong></p>
                      <p>Primary Energy: <strong>{data.primaryEnergySource}</strong></p>
                    </div>
                  </div>

                  {/* Section 4 Review */}
                  <div className="pt-4">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-semibold text-sm text-[var(--ink)]">Certifications ({data.certificationsList.length})</h4>
                      <Button variant="ghost" className="!py-1 !px-2 text-xs" onClick={() => setStep(4)}>
                        Edit
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.certificationsList.map((c, i) => (
                        <span key={i} className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-xs text-amber-900 rounded-md font-medium">
                          {c.name} ({c.status})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-[var(--border-dk)] flex justify-between">
                  <Button type="button" variant="secondary" onClick={() => setStep(5)}>
                    ← Back to Goals
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleFinalSubmit}
                    isLoading={isLoading}
                    icon={<Sparkles className="w-4 h-4" />}
                  >
                    Submit & Generate Compliance Profile →
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Right Column Sticky Summary Panel */}
          <div className="lg:col-span-1">
            <AssessmentSummaryPanel
              currentStep={step}
              completionPercentage={completionPercentage}
            />
          </div>
        </div>
      )}

      {/* STEP 7: SAAS GENERATION TRANSITION MODAL */}
      <GeneratingProfileModal isOpen={isGenerating} />
    </div>
  );
};
