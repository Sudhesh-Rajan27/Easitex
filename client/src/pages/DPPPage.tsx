import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search, QrCode, RefreshCw, Trash2, Eye,
  Bot, Cloud, Droplets, Zap, Package, ChevronRight, ChevronLeft,
  Check, LayoutGrid, List,
  ArrowLeft, Download, Globe, Leaf, FileText
} from "lucide-react";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { SectionHeader, EmptyState, SkeletonLoader, Spinner } from "../components/ui/CommonUI";
import {
  PassportStatusBadge, ImpactBadge, PassportCard, EnvMetricCard,
  MaterialCard, SupplierCard, CertificationCard,
  DPPWizardStepper, DPPGeneratingModal
} from "../components/dpp/DPPComponents";
import { useDPPStore, type DPPWizardStep } from "../context/useDPPStore";
import type { DPPMaterial, DPPSupplier } from "../services/dppService";

// ─── PRODUCT CATEGORIES ─────────────────────────────────────────────────────
const CATEGORIES = [
  "T-Shirts & Tops", "Outerwear & Hoodies", "Trousers & Jeans",
  "Dresses & Skirts", "Sportswear & Activewear", "Underwear & Socks",
  "Knitwear & Sweaters", "Workwear & Uniforms", "Accessories",
];

const COUNTRIES = [
  "Denmark", "Germany", "France", "Sweden", "Netherlands",
  "India", "Bangladesh", "Turkey", "Portugal", "Italy",
];

const TRACEABILITY_LEVELS = ["FULL", "PARTIAL", "UNKNOWN"];

// ─────────────────────────────────────────────────────────────────────────────
//  DPP CALCULATOR PAGE — Main Entry Point
// ─────────────────────────────────────────────────────────────────────────────

export const DPPPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    passports, selectedPassport, currentView, wizardStep, formData,
    isLoading, isGenerating, error,
    setView, setWizardStep, updateFormField,
    fetchPassports, fetchPassportById,
    createPassport, deletePassport,
    resetForm, clearError,
  } = useDPPStore();

  // Local UI state
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Local wizard state for dynamic arrays
  const [materials, setMaterials] = useState<DPPMaterial[]>([]);
  const [suppliers, setSuppliers] = useState<DPPSupplier[]>([]);
  const [newMat, setNewMat] = useState<DPPMaterial>({ materialName: "", percentage: 0 });
  const [newSup, setNewSup] = useState<DPPSupplier>({ supplierName: "", country: "", materialSupplied: "", certified: false, traceabilityLevel: "FULL" });

  useEffect(() => { fetchPassports(); }, []);

  // ── Derived ─────────────────────────────────────────────────────────────
  const filtered = passports.filter((p) => {
    const matchSearch = !search || p.productName.toLowerCase().includes(search.toLowerCase()) || (p.passportNumber || "").toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "ALL" || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  // ── Handlers ─────────────────────────────────────────────────────────────
  const handleStartWizard = () => {
    resetForm();
    setMaterials([]);
    setSuppliers([]);
    setView("WIZARD");
    setWizardStep(1);
  };

  const handleWizardNext = () => {
    if (wizardStep < 6) setWizardStep((wizardStep + 1) as DPPWizardStep);
  };

  const handleWizardBack = () => {
    if (wizardStep > 1) setWizardStep((wizardStep - 1) as DPPWizardStep);
    else setView("DASHBOARD");
  };

  const handleAddMaterial = () => {
    if (!newMat.materialName || newMat.percentage <= 0) return;
    const updated = [...materials, { ...newMat }];
    setMaterials(updated);
    updateFormField("materials", updated);
    setNewMat({ materialName: "", percentage: 0 });
  };

  const handleRemoveMaterial = (i: number) => {
    const updated = materials.filter((_, idx) => idx !== i);
    setMaterials(updated);
    updateFormField("materials", updated);
  };

  const handleAddSupplier = () => {
    if (!newSup.supplierName) return;
    const updated = [...suppliers, { ...newSup }];
    setSuppliers(updated);
    updateFormField("suppliers", updated);
    setNewSup({ supplierName: "", country: "", materialSupplied: "", certified: false, traceabilityLevel: "FULL" });
  };

  const handleRemoveSupplier = (i: number) => {
    const updated = suppliers.filter((_, idx) => idx !== i);
    setSuppliers(updated);
    updateFormField("suppliers", updated);
  };

  const handleGenerateSubmit = async () => {
    const passport = await createPassport();
    if (passport) {
      setTimeout(() => {
        useDPPStore.setState({ isGenerating: false, wizardStep: 1 });
        setView("DETAIL");
      }, 2500);
    } else {
      // On failure reset wizard step so user can try again
      setWizardStep(6);
    }
  };

  const [popupWarning, setPopupWarning] = useState<string | null>(null);

  const handleDownloadPDF = () => {
    if (!selectedPassport) return;
    const p = selectedPassport;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setPopupWarning("Please allow popups in your browser settings to download or print the Digital Product Passport PDF.");
      return;
    }

    const materialsHTML = (p.materials || [])
      .map((m) => `<tr><td style="padding:10px;border:1px solid #e0d8cd;">${m.materialName}</td><td style="padding:10px;border:1px solid #e0d8cd;font-weight:bold;color:#1c2b1e;">${m.percentage}%</td><td style="padding:10px;border:1px solid #e0d8cd;">${m.countryOfOrigin || "—"}</td></tr>`)
      .join("");

    const suppliersHTML = (p.suppliers || [])
      .map((s) => `<tr><td style="padding:10px;border:1px solid #e0d8cd;">${s.supplierName}</td><td style="padding:10px;border:1px solid #e0d8cd;">${s.country}</td><td style="padding:10px;border:1px solid #e0d8cd;">${s.materialSupplied}</td></tr>`)
      .join("");

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Digital Product Passport - ${p.passportNumber}</title>
          <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; color: #1c2b1e; background: #fff; }
            .header { border-bottom: 3px solid #d4af37; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
            .title { font-size: 26px; font-weight: bold; margin: 5px 0 0 0; color: #1c2b1e; }
            .badge { background: #1c2b1e; color: #d4af37; padding: 6px 12px; border-radius: 4px; font-family: monospace; font-size: 13px; font-weight: bold; }
            .section { margin-bottom: 30px; }
            .section-title { font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #5a6e5c; border-bottom: 1px solid #e0d8cd; padding-bottom: 6px; margin-bottom: 15px; }
            .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 13px; }
            .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; font-size: 13px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
            th { background: #f5f0eb; padding: 10px; text-align: left; border: 1px solid #e0d8cd; font-size: 11px; text-transform: uppercase; color: #5a6e5c; }
            .impact-card { background: #f9f6f0; border: 1px solid #e0d8cd; padding: 16px; border-radius: 6px; text-align: center; }
            .footer { margin-top: 60px; padding-top: 20px; border-top: 1px solid #e0d8cd; font-size: 11px; color: #7a8e7c; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <span style="font-size:11px;font-weight:bold;color:#d4af37;text-transform:uppercase;letter-spacing:1.5px;">EasiTex Compliance Platform</span>
              <h1 class="title">${p.productName}</h1>
              <p style="margin:5px 0 0 0;font-size:13px;color:#5a6e5c;">${p.brand || "EasiTex"} · ${p.category || "Apparel"}</p>
            </div>
            <div>
              <span class="badge">${p.passportNumber}</span>
              <div style="font-size:11px;color:#666;margin-top:6px;text-align:right;">Version: v${p.version} | Status: ${p.status}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">1. Product Specification</div>
            <div class="grid-3">
              <div><strong>SKU:</strong> ${p.sku || "—"}</div>
              <div><strong>GTIN:</strong> ${p.gtin || "—"}</div>
              <div><strong>Origin:</strong> ${p.countryOfOrigin || "—"}</div>
              <div><strong>Batch Number:</strong> ${p.batchNumber || "—"}</div>
              <div><strong>Created Date:</strong> ${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</div>
              <div><strong>Compliance Score:</strong> ${p.overallComplianceScore || 100}%</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">2. Material Composition</div>
            <table>
              <thead>
                <tr><th>Material Name</th><th>Percentage</th><th>Country of Origin</th></tr>
              </thead>
              <tbody>
                ${materialsHTML || '<tr><td colspan="3" style="padding:10px;">No material data recorded.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="section">
            <div class="section-title">3. Environmental Impact (ISO 14040/14044 LCA)</div>
            <div class="grid-3">
              <div class="impact-card">
                <div style="font-size:10px;color:#5a6e5c;text-transform:uppercase;font-weight:bold;">Carbon Footprint</div>
                <div style="font-size:22px;font-weight:bold;color:#1c2b1e;margin-top:4px;">${p.carbonFootprint || 0} kg CO₂e</div>
              </div>
              <div class="impact-card">
                <div style="font-size:10px;color:#5a6e5c;text-transform:uppercase;font-weight:bold;">Water Footprint</div>
                <div style="font-size:22px;font-weight:bold;color:#27ae60;margin-top:4px;">${p.waterFootprint || 0} L</div>
              </div>
              <div class="impact-card">
                <div style="font-size:10px;color:#5a6e5c;text-transform:uppercase;font-weight:bold;">Energy Consumption</div>
                <div style="font-size:22px;font-weight:bold;color:#f39c12;margin-top:4px;">${p.energyConsumption || 0} kWh</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">4. Supply Chain Traceability</div>
            <table>
              <thead>
                <tr><th>Supplier Name</th><th>Country</th><th>Material Supplied</th></tr>
              </thead>
              <tbody>
                ${suppliersHTML || '<tr><td colspan="3" style="padding:10px;">No supplier data recorded.</td></tr>'}
              </tbody>
            </table>
          </div>

          <div class="section">
            <div class="section-title">5. Circularity & End-of-Life</div>
            <div class="grid-2">
              <div><strong>Repairable:</strong> ${p.repairable ? "Yes" : "No"}</div>
              <div><strong>Recyclable:</strong> ${p.recyclable ? "Yes" : "No"}</div>
              <div><strong>Recycled Content:</strong> ${p.recycledContent || 0}%</div>
            </div>
          </div>

          <div class="footer">
            Official Digital Product Passport generated by EasiTex Sustainability Compliance Platform.<br/>
            Confidential & Verified Supply Chain Intelligence.
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleDelete = async (id: string) => {
    setDeleteTarget(null);
    await deletePassport(id);
  };

  const handleView = async (id: string) => {
    await fetchPassportById(id);
  };

  const totalMatPct = materials.reduce((s, m) => s + Number(m.percentage || 0), 0);

  // ── GENERATING OVERLAY ─────────────────────────────────────────────────
  if (isGenerating) return <DPPGeneratingModal />;

  // =======================================================================
  //  VIEW 1: DASHBOARD
  // =======================================================================
  if (currentView === "DASHBOARD") {
    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        <SectionHeader
          kicker="Digital Product Passport"
          title="Passport Management"
          description="Manage and publish Digital Product Passports for all your products."
          action={
            <div className="flex items-center gap-3">
              <Button variant="secondary" className="!py-2 !px-4 text-sm" icon={<RefreshCw className="w-4 h-4" />} onClick={() => fetchPassports()}>
                Refresh
              </Button>
              <Button variant="primary" icon={<Plus className="w-4 h-4" />} onClick={handleStartWizard}>
                Create Passport
              </Button>
            </div>
          }
        />

        {/* Error Banner */}
        {error && (
          <div className="bg-[rgba(231,76,60,0.08)] border border-[rgba(231,76,60,0.25)] rounded-[var(--r)] p-4 flex items-center justify-between">
            <p className="text-sm text-[var(--danger,#E74C3C)]">{error}</p>
            <button onClick={clearError} className="text-xs text-[var(--mute)] hover:text-[var(--ink)]">Dismiss</button>
          </div>
        )}

        {/* Search & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mute)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search passports..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] transition-colors"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] text-[var(--ink)]"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <div className="flex items-center gap-1 ml-auto">
            <button onClick={() => setViewMode("GRID")} className={`p-2 rounded-[var(--r)] transition-colors ${viewMode === "GRID" ? "bg-[var(--gold)] text-[var(--ink)]" : "text-[var(--mute)] hover:bg-[rgba(28,43,30,0.06)]"}`}>
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode("TABLE")} className={`p-2 rounded-[var(--r)] transition-colors ${viewMode === "TABLE" ? "bg-[var(--gold)] text-[var(--ink)]" : "text-[var(--mute)] hover:bg-[rgba(28,43,30,0.06)]"}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <SkeletonLoader variant="card" count={3} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No Digital Product Passports Found"
            description="Create your first Digital Product Passport to publish verified sustainability information, certifications, and traceability data."
            actionText="Create First Passport"
            onAction={handleStartWizard}
            icon={<QrCode className="w-8 h-8" />}
          />
        ) : viewMode === "GRID" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((p) => (
              <PassportCard
                key={p._id}
                passport={p}
                onView={handleView}
                onDelete={(id) => setDeleteTarget(id)}
              />
            ))}
          </div>
        ) : (
          <Card className="!p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-[rgba(28,43,30,0.04)] border-b border-[var(--border-dk)]">
                <tr>
                  {["Passport Number", "Product", "Category", "Created", "Actions"].map((h) => (
                    <th key={h} className="text-left text-[10px] font-bold uppercase tracking-wider text-[var(--mute)] px-5 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)]">
                {filtered.map((p) => (
                  <tr key={p._id} className="hover:bg-[rgba(201,168,76,0.04)] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-[var(--gold)]">{p.passportNumber}</td>
                    <td className="px-5 py-3.5 font-medium text-[var(--ink)] whitespace-nowrap">{p.productName}</td>
                    <td className="px-5 py-3.5 text-[#5a6e5c] whitespace-nowrap">{p.category || "—"}</td>
                    <td className="px-5 py-3.5 text-[#5a6e5c] whitespace-nowrap">{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleView(p._id)} className="text-[var(--sage)] hover:text-[var(--ink)] transition-colors" title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(p._id)} className="text-[var(--danger,#E74C3C)] hover:text-red-700 transition-colors" title="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* Delete Confirmation Modal */}
        {deleteTarget && (
          <div className="fixed inset-0 bg-[rgba(28,43,30,0.6)] z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[var(--r-lg)] p-6 max-w-sm w-full shadow-xl">
              <div className="w-12 h-12 rounded-full bg-[rgba(231,76,60,0.10)] flex items-center justify-center mb-4 mx-auto">
                <Trash2 className="w-6 h-6 text-[var(--danger,#E74C3C)]" />
              </div>
              <h3 className="font-serif-display text-xl text-[var(--ink)] text-center mb-2">Delete Passport?</h3>
              <p className="text-sm text-[#5a6e5c] text-center mb-6">This action cannot be undone. The passport and its QR code will be permanently removed.</p>
              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1 !py-2" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                <Button variant="danger" className="flex-1 !py-2" onClick={() => handleDelete(deleteTarget)}>Delete</Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =======================================================================
  //  VIEW 2: WIZARD
  // =======================================================================
  if (currentView === "WIZARD") {
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <SectionHeader
          kicker="Create Passport"
          title="Digital Product Passport Wizard"
          description="Build a comprehensive Digital Product Passport for your product in 6 steps."
        />

        <DPPWizardStepper currentStep={wizardStep} />

        <Card>
          {/* ── STEP 1: Product Information ── */}
          {wizardStep === 1 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Product Information</h3>
                <p className="text-sm text-[#5a6e5c]">Enter core product identity information.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input label="Product Name *" id="productName" value={formData.productName || ""} onChange={(e) => updateFormField("productName", e.target.value)} placeholder="e.g. Nordic Eco Organic Cotton Hoodie" required />
                <Input label="SKU" id="sku" value={formData.sku || ""} onChange={(e) => updateFormField("sku", e.target.value)} placeholder="e.g. HOOD-GOTS-2026" />
                <Input label="GTIN / Barcode" id="gtin" value={formData.gtin || ""} onChange={(e) => updateFormField("gtin", e.target.value)} placeholder="e.g. 05701234567890" />
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[var(--ink)]">Category</label>
                  <select value={formData.category || ""} onChange={(e) => updateFormField("category", e.target.value)} className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] text-[var(--ink)]">
                    <option value="">Select category</option>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <Input label="Brand" id="brand" value={formData.brand || ""} onChange={(e) => updateFormField("brand", e.target.value)} placeholder="e.g. Nordic Organic" />
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-[var(--ink)]">Country of Origin</label>
                  <select value={formData.countryOfOrigin || ""} onChange={(e) => updateFormField("countryOfOrigin", e.target.value)} className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] text-[var(--ink)]">
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Description</label>
                  <textarea value={formData.description || ""} onChange={(e) => updateFormField("description", e.target.value)} rows={3} placeholder="Brief product description..." className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] resize-none text-[var(--ink)]" />
                </div>
                <Input label="Batch Number" id="batchNumber" value={formData.batchNumber || ""} onChange={(e) => updateFormField("batchNumber", e.target.value)} placeholder="e.g. BATCH-2026-08" />
              </div>
            </div>
          )}

          {/* ── STEP 2: Manufacturer ── */}
          {wizardStep === 2 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Manufacturer Information</h3>
                <p className="text-sm text-[#5a6e5c]">This information is auto-populated from your company profile.</p>
              </div>
              <div className="bg-[rgba(122,158,126,0.08)] border border-[rgba(122,158,126,0.2)] rounded-[var(--r)] p-4 mb-4">
                <p className="text-xs text-[var(--sage)] font-medium">✓ Manufacturer details are automatically retrieved from your Company Assessment profile.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Input label="Company Name" id="companyName" value="(Auto-filled from profile)" disabled />
                <Input label="Country" id="country" value="(Auto-filled from profile)" disabled />
                <Input label="Address / Headquarters" id="address" value="(Auto-filled from profile)" disabled />
                <Input label="Website" id="website" value="https://easitex-compliance.com" disabled />
              </div>
            </div>
          )}

          {/* ── STEP 3: Materials ── */}
          {wizardStep === 3 && (
            <div className="space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Material Composition</h3>
                  <p className="text-sm text-[#5a6e5c]">Add all material components. Total must equal 100%.</p>
                </div>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${totalMatPct === 100 ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : "bg-[rgba(243,156,18,0.12)] text-[var(--warning,#F39C12)]"}`}>
                  {totalMatPct}% / 100%
                </span>
              </div>

              {/* Existing Materials */}
              {materials.length > 0 && (
                <div className="space-y-2">
                  {materials.map((m, i) => (
                    <div key={i} className="flex items-center gap-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-3 border border-[var(--border-dk)]">
                      <Leaf className="w-4 h-4 text-[var(--sage)] flex-shrink-0" />
                      <div className="flex-1 grid grid-cols-3 gap-2">
                        <span className="text-sm font-medium text-[var(--ink)]">{m.materialName}</span>
                        <span className="text-sm text-[var(--gold)] font-semibold">{m.percentage}%</span>
                        <span className="text-xs text-[#5a6e5c]">{m.countryOfOrigin || "—"}</span>
                      </div>
                      <button onClick={() => handleRemoveMaterial(i)} className="text-[var(--danger,#E74C3C)] hover:text-red-700 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Material Form */}
              <div className="bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.2)] rounded-[var(--r-lg)] p-4">
                <p className="text-xs font-semibold text-[var(--ink)] mb-3">Add Material</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <input value={newMat.materialName} onChange={(e) => setNewMat({ ...newMat, materialName: e.target.value })} placeholder="Material name (e.g. GOTS Cotton)" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                  </div>
                  <input type="number" min={0} max={100} value={newMat.percentage} onChange={(e) => setNewMat({ ...newMat, percentage: Number(e.target.value) })} placeholder="%" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                  <input value={newMat.countryOfOrigin || ""} onChange={(e) => setNewMat({ ...newMat, countryOfOrigin: e.target.value })} placeholder="Origin country" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                </div>
                <button onClick={handleAddMaterial} className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--gold)] hover:text-[var(--gold-lt)] transition-colors">
                  <Plus className="w-4 h-4" />Add Material
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 4: Supply Chain ── */}
          {wizardStep === 4 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Supply Chain Traceability</h3>
                <p className="text-sm text-[#5a6e5c]">Add suppliers and document your supply chain.</p>
              </div>

              {suppliers.length > 0 && (
                <div className="space-y-2">
                  {suppliers.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-3 border border-[var(--border-dk)]">
                      <Globe className="w-4 h-4 text-[var(--sage)] flex-shrink-0" />
                      <div className="flex-1 grid grid-cols-3 gap-2">
                        <span className="text-sm font-medium text-[var(--ink)]">{s.supplierName}</span>
                        <span className="text-xs text-[#5a6e5c]">{s.country} — {s.materialSupplied}</span>
                        <span className={`text-[10px] font-bold ${s.traceabilityLevel === "FULL" ? "text-[var(--success,#27AE60)]" : s.traceabilityLevel === "PARTIAL" ? "text-[var(--warning,#F39C12)]" : "text-[var(--danger,#E74C3C)]"}`}>{s.traceabilityLevel}</span>
                      </div>
                      <button onClick={() => handleRemoveSupplier(i)} className="text-[var(--danger,#E74C3C)] hover:text-red-700 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.2)] rounded-[var(--r-lg)] p-4">
                <p className="text-xs font-semibold text-[var(--ink)] mb-3">Add Supplier</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <input value={newSup.supplierName} onChange={(e) => setNewSup({ ...newSup, supplierName: e.target.value })} placeholder="Supplier name" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                  <input value={newSup.country} onChange={(e) => setNewSup({ ...newSup, country: e.target.value })} placeholder="Country" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                  <input value={newSup.materialSupplied} onChange={(e) => setNewSup({ ...newSup, materialSupplied: e.target.value })} placeholder="Material supplied" className="w-full py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                  <select value={newSup.traceabilityLevel} onChange={(e) => setNewSup({ ...newSup, traceabilityLevel: e.target.value as any })} className="py-2 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] text-[var(--ink)]">
                    {TRACEABILITY_LEVELS.map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <label className="flex items-center gap-2 text-sm text-[var(--ink)]">
                    <input type="checkbox" checked={newSup.certified} onChange={(e) => setNewSup({ ...newSup, certified: e.target.checked })} className="rounded" />
                    Certified Supplier
                  </label>
                </div>
                <button onClick={handleAddSupplier} className="mt-3 flex items-center gap-2 text-sm font-semibold text-[var(--gold)] hover:text-[var(--gold-lt)] transition-colors">
                  <Plus className="w-4 h-4" />Add Supplier
                </button>
              </div>
            </div>
          )}

          {/* ── STEP 5: Circularity ── */}
          {wizardStep === 5 && (
            <div className="space-y-5">
              <div>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Circularity & End-of-Life</h3>
                <p className="text-sm text-[#5a6e5c]">Define the product's circular economy properties.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex items-center justify-between p-4 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] border border-[var(--border-dk)]">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">Repairable</p>
                    <p className="text-xs text-[#5a6e5c]">Can the product be repaired?</p>
                  </div>
                  <button
                    onClick={() => updateFormField("repairable", !formData.repairable)}
                    className={`w-12 h-6 rounded-full transition-all duration-200 relative ${formData.repairable ? "bg-[var(--sage)]" : "bg-[var(--border-dk)]"}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${formData.repairable ? "left-6" : "left-0.5"}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] border border-[var(--border-dk)]">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">Recyclable</p>
                    <p className="text-xs text-[#5a6e5c]">Can the product be recycled?</p>
                  </div>
                  <button
                    onClick={() => updateFormField("recyclable", !formData.recyclable)}
                    className={`w-12 h-6 rounded-full transition-all duration-200 relative ${formData.recyclable ? "bg-[var(--sage)]" : "bg-[var(--border-dk)]"}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200 ${formData.recyclable ? "left-6" : "left-0.5"}`} />
                  </button>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Recycled Content (%)</label>
                  <input type="number" min={0} max={100} value={formData.recycledContent || 0} onChange={(e) => updateFormField("recycledContent", Number(e.target.value))} className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)]" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Reuse Instructions</label>
                <textarea value={formData.reuseInstructions || ""} onChange={(e) => updateFormField("reuseInstructions", e.target.value)} rows={2} className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] resize-none text-[var(--ink)]" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--ink)] block mb-1">Disposal Instructions</label>
                <textarea value={formData.disposalInstructions || ""} onChange={(e) => updateFormField("disposalInstructions", e.target.value)} rows={2} className="w-full py-2.5 px-3 text-sm border border-[var(--border-dk)] rounded-[var(--r)] bg-white focus:outline-none focus:border-[var(--gold)] resize-none text-[var(--ink)]" />
              </div>
            </div>
          )}

          {/* ── STEP 6: Review ── */}
          {wizardStep === 6 && (
            <div className="space-y-6">
              <div>
                <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Review & Generate</h3>
                <p className="text-sm text-[#5a6e5c]">Review all information before generating your Digital Product Passport.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-4 border border-[var(--border-dk)]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] mb-3">Product</p>
                  <div className="space-y-2">
                    {[["Name", formData.productName], ["SKU", formData.sku], ["GTIN", formData.gtin], ["Category", formData.category], ["Brand", formData.brand], ["Origin", formData.countryOfOrigin]].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-[#5a6e5c]">{k}</span>
                        <span className="font-medium text-[var(--ink)]">{v || "—"}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-4 border border-[var(--border-dk)]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] mb-3">Materials ({materials.length})</p>
                  {materials.length === 0 ? <p className="text-xs text-[var(--mute)]">No materials added.</p> : (
                    <div className="space-y-1">
                      {materials.map((m, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-[#5a6e5c]">{m.materialName}</span>
                          <span className="font-semibold text-[var(--gold)]">{m.percentage}%</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-4 border border-[var(--border-dk)]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] mb-3">Suppliers ({suppliers.length})</p>
                  {suppliers.length === 0 ? <p className="text-xs text-[var(--mute)]">No suppliers added.</p> : (
                    <div className="space-y-1">
                      {suppliers.map((s, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-[#5a6e5c]">{s.supplierName}</span>
                          <span className="font-medium text-[var(--ink)]">{s.country}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-4 border border-[var(--border-dk)]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)] mb-3">Circularity</p>
                  <div className="space-y-2">
                    {[["Repairable", formData.repairable ? "Yes" : "No"], ["Recyclable", formData.recyclable ? "Yes" : "No"], ["Recycled Content", `${formData.recycledContent || 0}%`]].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-[#5a6e5c]">{k}</span>
                        <span className="font-medium text-[var(--ink)]">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="bg-[rgba(201,168,76,0.08)] border border-[rgba(201,168,76,0.25)] rounded-[var(--r)] p-4">
                <p className="text-xs text-[var(--gold)] font-medium">✓ Sustainability metrics will be automatically pulled from your LCA Report</p>
                <p className="text-xs text-[var(--gold)] font-medium mt-1">✓ Compliance data will be automatically pulled from your Compliance Dashboard</p>
                <p className="text-xs text-[var(--gold)] font-medium mt-1">✓ A QR Code will be generated and your public passport will be published</p>
              </div>
            </div>
          )}

          {/* Wizard Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-[var(--border-dk)]">
            <Button variant="secondary" icon={<ChevronLeft className="w-4 h-4" />} onClick={handleWizardBack} className="!py-2 !px-4 text-sm">
              {wizardStep === 1 ? "Cancel" : "Back"}
            </Button>
            {wizardStep < 6 ? (
              <Button variant="primary" onClick={handleWizardNext} disabled={wizardStep === 1 && !formData.productName} className="!py-2 !px-5 text-sm">
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button variant="primary" onClick={handleGenerateSubmit} isLoading={isLoading}>
                Generate Passport ✓
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // =======================================================================
  //  VIEW 3: DETAIL
  // =======================================================================
  if (currentView === "DETAIL" && selectedPassport) {
    const p = selectedPassport;
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        {/* Back */}
        <button onClick={() => setView("DASHBOARD")} className="flex items-center gap-2 text-sm text-[var(--sage)] hover:text-[var(--ink)] transition-colors mb-2">
          <ArrowLeft className="w-4 h-4" />Back to Passports
        </button>

        {/* ── SECTION 1: Passport Header ── */}
        <div className="bg-gradient-to-r from-[var(--ink)] to-[var(--ink-mid)] rounded-[var(--r-lg)] p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[rgba(201,168,76,0.06)] rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-[rgba(122,158,126,0.06)] rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex items-start gap-5">
                <div className="w-20 h-20 rounded-[var(--r-lg)] bg-[rgba(201,168,76,0.15)] flex items-center justify-center flex-shrink-0 border border-[rgba(255,255,255,0.1)]">
                  <FileText className="w-10 h-10 text-[var(--gold)]" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="text-[10px] font-mono bg-[rgba(201,168,76,0.2)] text-[var(--gold)] px-2.5 py-1 rounded font-bold">{p.passportNumber}</span>
                  </div>
                  <h1 className="font-serif-display text-2xl md:text-3xl text-white mb-1">{p.productName}</h1>
                  <p className="text-sm text-[rgba(255,255,255,0.7)]">{p.brand} · {p.category}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[var(--gold)] hover:bg-[var(--gold-lt)] text-[var(--ink)] text-xs font-bold rounded-[var(--r)] shadow-md transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />Download Passport (PDF)
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="xl:col-span-2 space-y-6">

            {/* ── SECTION 2: Product Information ── */}
            <Card title="Product Information" subtitle="Core product identity data">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-4">
                {[
                  ["Product Name", p.productName], ["SKU", p.sku], ["GTIN", p.gtin],
                  ["Brand", p.brand], ["Category", p.category], ["Country of Origin", p.countryOfOrigin],
                  ["Batch Number", p.batchNumber],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">{label}</p>
                    <p className="text-sm font-medium text-[var(--ink)]">{value || "—"}</p>
                  </div>
                ))}
                {p.description && (
                  <div className="col-span-2 md:col-span-3">
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Description</p>
                    <p className="text-sm text-[#5a6e5c]">{p.description}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* ── SECTION 3: Manufacturer ── */}
            <Card title="Manufacturer" subtitle="Production facility information">
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {[["Company Name", p.companyName], ["Address", p.manufacturerAddress], ["Website", p.website]].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">{label}</p>
                    <p className="text-sm font-medium text-[var(--ink)]">{value || "—"}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* ── SECTION 4: Material Composition ── */}
            <Card title="Material Composition" subtitle="Fibre and material breakdown">
              {!p.materials || p.materials.length === 0 ? (
                <p className="text-sm text-[var(--mute)] py-4 text-center">No material data recorded.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {p.materials.map((m, i) => (
                    <MaterialCard key={i} name={m.materialName} percentage={m.percentage} origin={m.countryOfOrigin} recycledContent={m.recycledContent} />
                  ))}
                </div>
              )}
            </Card>

            {/* ── SECTION 5: Sustainability (from LCA) ── */}
            <Card title="Sustainability Metrics" subtitle="Environmental impact from Life Cycle Assessment">
              {!p.carbonFootprint ? (
                <div className="bg-[rgba(201,168,76,0.06)] rounded-[var(--r)] p-4 text-center">
                  <p className="text-sm text-[#5a6e5c]">Complete a Life Cycle Assessment to populate sustainability metrics.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <EnvMetricCard label="Carbon Footprint" value={p.carbonFootprint} unit="kg CO₂e" icon={<Cloud className="w-5 h-5" />} color="text-[#5a6e5c]" bgColor="bg-[rgba(28,43,30,0.06)]" />
                  <EnvMetricCard label="Water Footprint" value={p.waterFootprint || 0} unit="L" icon={<Droplets className="w-5 h-5" />} color="text-blue-500" bgColor="bg-blue-50" />
                  <EnvMetricCard label="Energy Use" value={p.energyConsumption || 0} unit="kWh" icon={<Zap className="w-5 h-5" />} color="text-[var(--warning,#F39C12)]" bgColor="bg-[rgba(243,156,18,0.10)]" />
                  <EnvMetricCard label="Waste" value={p.wasteGeneration || 0} unit="kg" icon={<Package className="w-5 h-5" />} color="text-[var(--mute)]" bgColor="bg-[rgba(28,43,30,0.06)]" />
                  <div className="md:col-span-2 flex items-center gap-3 bg-[rgba(28,43,30,0.03)] border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5">
                    <Leaf className="w-6 h-6 text-[var(--sage)]" />
                    <div>
                      <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Overall Impact Rating</p>
                      <ImpactBadge rating={p.impactRating} />
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* ── SECTION 6: Certifications ── */}
            <Card title="Certifications" subtitle="Third-party verified certifications">
              {!p.certifications || p.certifications.length === 0 ? (
                <p className="text-sm text-[var(--mute)] py-4 text-center">No certifications recorded.</p>
              ) : (
                <div className="space-y-2">
                  {p.certifications.map((cert, i) => (
                    <CertificationCard key={i} name={cert.name} issuedBy={cert.issuedBy} expiryDate={cert.expiryDate} status={cert.status} />
                  ))}
                </div>
              )}
            </Card>

            {/* ── SECTION 7: Compliance ── */}
            <Card title="Compliance Information" subtitle="Regulatory compliance status from Compliance Dashboard">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-1">Overall Compliance Score</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-[var(--border-dk)] rounded-full h-2.5">
                        <div
                          className="h-2.5 rounded-full bg-gradient-to-r from-[var(--sage)] to-[var(--gold)]"
                          style={{ width: `${p.overallComplianceScore || 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold text-[var(--ink)]">{p.overallComplianceScore || 0}%</span>
                    </div>
                  </div>
                  <PassportStatusBadge status={p.complianceStatus || "COMPLIANT"} />
                </div>
                {p.applicableRegulations && p.applicableRegulations.length > 0 && (
                  <div>
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-2">Applicable Regulations</p>
                    <div className="flex flex-wrap gap-2">
                      {p.applicableRegulations.map((reg, i) => (
                        <span key={i} className="text-[10px] font-medium bg-[rgba(52,152,219,0.10)] text-[#1a5276] px-2.5 py-1 rounded-full">{typeof reg === "string" ? reg : (reg as any).regulation || (reg as any).code}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* ── SECTION 8: Supply Chain ── */}
            <Card title="Supply Chain Traceability" subtitle="Verified supplier network">
              {!p.suppliers || p.suppliers.length === 0 ? (
                <p className="text-sm text-[var(--mute)] py-4 text-center">No supply chain data recorded.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {p.suppliers.map((s, i) => (
                    <SupplierCard key={i} name={s.supplierName} country={s.country} material={s.materialSupplied} certified={s.certified} traceabilityLevel={s.traceabilityLevel} />
                  ))}
                </div>
              )}
            </Card>

            {/* ── SECTION 9: Circularity ── */}
            <Card title="Circularity" subtitle="End-of-life and circular economy properties">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${p.repairable ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : "bg-[rgba(28,43,30,0.06)] text-[var(--mute)]"}`}>
                    {p.repairable ? <Check className="w-4 h-4" /> : <span className="text-xs">✗</span>}
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide">Repairable</p>
                    <p className="text-sm font-semibold text-[var(--ink)]">{p.repairable ? "Yes" : "No"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${p.recyclable ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : "bg-[rgba(28,43,30,0.06)] text-[var(--mute)]"}`}>
                    {p.recyclable ? <Check className="w-4 h-4" /> : <span className="text-xs">✗</span>}
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide">Recyclable</p>
                    <p className="text-sm font-semibold text-[var(--ink)]">{p.recyclable ? "Yes" : "No"}</p>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-1">Recycled Content</p>
                  <p className="text-sm font-semibold text-[var(--gold)]">{p.recycledContent || 0}%</p>
                </div>
              </div>
              {p.reuseInstructions && (
                <div className="mt-4 pt-4 border-t border-[var(--border-dk)]">
                  <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-1">Reuse Instructions</p>
                  <p className="text-sm text-[#5a6e5c]">{p.reuseInstructions}</p>
                </div>
              )}
              {p.disposalInstructions && (
                <div className="mt-3">
                  <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-1">Disposal Instructions</p>
                  <p className="text-sm text-[#5a6e5c]">{p.disposalInstructions}</p>
                </div>
              )}
            </Card>
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <div className="space-y-5">
            {/* ── SECTION 10: PDF Export Card ── */}
            <div className="bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.25)] rounded-[var(--r-lg)] p-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-[var(--gold)]/15 border border-[var(--gold)]/30 flex items-center justify-center mx-auto text-[var(--gold)]">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--ink)]">Digital Product Passport</p>
                <p className="text-xs font-mono text-[var(--gold)] mt-0.5">{p.passportNumber}</p>
                <p className="text-xs text-[#5a6e5c] mt-2">Generate and download full PDF report including materials, LCA impact metrics, and supply chain audit data.</p>
              </div>
              <button
                onClick={handleDownloadPDF}
                className="w-full flex items-center justify-center gap-2 text-xs font-bold py-3 px-4 bg-[var(--gold)] text-[var(--ink)] rounded-[var(--r)] hover:bg-[var(--gold-lt)] shadow-xs transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Passport (PDF)
              </button>
            </div>

            {/* Passport Meta */}
            <Card title="Passport Metadata" subtitle="Passport audit trail">
              <div className="space-y-3">
                {[
                  ["Passport Number", <span className="font-mono text-xs text-[var(--gold)]">{p.passportNumber}</span>],
                  ["Created", p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"],
                  ["Last Updated", p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : "—"],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex items-center justify-between text-sm">
                    <span className="text-[#5a6e5c]">{label}</span>
                    <span className="font-medium text-[var(--ink)]">{value}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* ── SECTION 11: AI Assistant ── */}
            <div className="bg-gradient-to-br from-[rgba(201,168,76,0.10)] to-[rgba(122,158,126,0.08)] border border-[rgba(201,168,76,0.2)] rounded-[var(--r-lg)] p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-full bg-[var(--gold)] flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 text-[var(--ink)]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink)]">AI Compliance Assistant</p>
                  <p className="text-xs text-[#5a6e5c]">Need help understanding this passport?</p>
                </div>
              </div>
              <button
                onClick={() => navigate("/ai-assistant")}
                className="w-full py-2.5 text-sm font-semibold text-[var(--ink)] bg-[var(--gold)] hover:bg-[var(--gold-lt)] rounded-[var(--r)] transition-all"
              >
                Ask AI Assistant
              </button>
            </div>
            {popupWarning && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
                <Card className="max-w-md w-full p-6 bg-white border border-amber-200 shadow-xl space-y-4 rounded-[var(--r-lg)]">
                  <div className="flex items-center gap-3 border-b border-amber-100 pb-3">
                    <div className="p-2 rounded-full bg-amber-100 text-amber-800">
                      <Bot className="w-5 h-5 text-amber-700" />
                    </div>
                    <div>
                      <h3 className="font-serif-display text-base text-[var(--ink)]">
                        Browser Popup Blocked
                      </h3>
                      <p className="text-xs text-[#5a6e5c]">
                        Digital Product Passport PDF Export
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-[var(--ink)] leading-relaxed">
                    {popupWarning}
                  </p>
                  <div className="flex justify-end pt-2">
                    <Button
                      type="button"
                      variant="primary"
                      className="text-xs bg-[var(--gold)] text-[var(--ink)]"
                      onClick={() => setPopupWarning(null)}
                    >
                      Got it
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Fallback
  return (
    <div className="flex items-center justify-center h-64">
      <Spinner size={36} />
    </div>
  );
};
