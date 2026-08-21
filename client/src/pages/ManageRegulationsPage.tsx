import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { SectionHeader, Spinner } from "../components/ui/CommonUI";
import { RegulationStatusBadge } from "../components/regulation/RegulationStatusBadge";
import { Scale, Search, Plus, Edit3, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import type { Regulation } from "../services/regulationService";

export const ManageRegulationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [regulations, setRegulations] = useState<Regulation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReg, setEditingReg] = useState<Regulation | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<Regulation | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Regulation>>({
    regulationCode: "",
    title: "",
    shortTitle: "",
    status: "In Force",
    jurisdiction: "EU" as any,
    category: "",
    scope: "",
    summary: "",
    description: "",
    regulationType: "REGULATION",
    regulatoryStatus: "ACTIVE",
    publicationStatus: "PUBLISHED",
    requirements: [],
    applicability: {
      industries: ["TEXTILE", "APPAREL"],
      companyTypes: ["MANUFACTURER", "IMPORTER"],
      regions: ["EU"],
    },
    source: {
      name: "EUR-Lex",
      url: "",
      documentTitle: "",
      legalIdentifier: "",
    },
  });

  const fetchRegulations = async () => {
    setLoading(true);
    try {
      const res = await api.get("/regulations?adminAll=true&limit=100");
      setRegulations(res.data.data || res.data || []);
    } catch (err) {
      console.error("Error fetching regulations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegulations();
  }, []);

  useEffect(() => {
    if (modalError) {
      const timer = setTimeout(() => setModalError(null), 15000);
      return () => clearTimeout(timer);
    }
  }, [modalError]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 15000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Dashboard card calculations
  const totalCount = regulations.length;
  const inForceCount = regulations.filter(
    (r) => (r.status || "").toUpperCase() === "IN FORCE" || r.regulatoryStatus === "ACTIVE"
  ).length;
  const upcomingCount = regulations.filter(
    (r) => (r.status || "").toUpperCase() === "UPCOMING" || r.regulatoryStatus === "UPCOMING"
  ).length;
  const proposedCount = regulations.filter(
    (r) => (r.status || "").toUpperCase() === "PROPOSED" || r.regulatoryStatus === "PROPOSED"
  ).length;
  const guidanceCount = regulations.filter(
    (r) => (r.status || "").toUpperCase() === "GUIDANCE"
  ).length;

  const filteredRegulations = regulations.filter((r) => {
    const title = (r.title || "").toLowerCase();
    const code = (r.regulationCode || "").toLowerCase();
    const shortTitle = (r.shortTitle || "").toLowerCase();
    const category = (r.category || "").toLowerCase();
    const q = search.toLowerCase();
    return title.includes(q) || code.includes(q) || shortTitle.includes(q) || category.includes(q);
  });

  const handleOpenAddModal = () => {
    setEditingReg(null);
    setModalError(null);
    setFormData({
      regulationCode: "",
      title: "",
      shortTitle: "",
      status: "In Force",
      jurisdiction: "EU" as any,
      category: "",
      scope: "",
      summary: "",
      description: "",
      regulationType: "REGULATION",
      regulatoryStatus: "ACTIVE",
      publicationStatus: "PUBLISHED",
      requirements: [
        {
          title: "",
          description: "",
          mandatory: true,
          applicability: "",
          status: "ACTIVE",
        },
      ],
      applicability: {
        industries: ["TEXTILE", "APPAREL"],
        companyTypes: ["MANUFACTURER"],
        regions: ["EU"],
      },
      source: {
        name: "EUR-Lex",
        url: "",
        documentTitle: "",
        legalIdentifier: "",
      },
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (reg: Regulation) => {
    setEditingReg(reg);
    setModalError(null);
    setFormData({
      ...reg,
      source: reg.source || { name: reg.officialSource || "EUR-Lex", url: "", documentTitle: "", legalIdentifier: "" },
      applicability: reg.applicability || { industries: [], companyTypes: [], regions: [] },
      requirements: reg.requirements || [],
    });
    setIsModalOpen(true);
  };

  const handleAddRequirement = () => {
    setFormData((prev) => ({
      ...prev,
      requirements: [
        ...(prev.requirements || []),
        {
          title: "",
          description: "",
          mandatory: true,
          applicability: "",
          status: "ACTIVE",
        },
      ],
    }));
  };

  const handleRemoveRequirement = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      requirements: (prev.requirements || []).filter((_, i) => i !== index),
    }));
  };

  const handleSaveRegulation = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    try {
      if (!formData.regulationCode || !formData.title) {
        setModalError("Regulation Code and Official Legal Title are required.");
        return;
      }
      if (!formData.summary) {
        setModalError("Executive Summary is required.");
        return;
      }
      if (!formData.scope) {
        setModalError("Regulation Scope is required.");
        return;
      }

      if (editingReg) {
        const { _id, createdAt, updatedAt, __v, ...updatePayload } = formData as any;
        const res = await api.put(`/regulations/${editingReg._id}`, updatePayload);
        const updatedDoc = res.data?.data || res.data;
        setMessage(`Regulation ${formData.regulationCode} updated successfully.`);
        setRegulations((prev) => prev.map((r) => (r._id === editingReg._id ? { ...r, ...updatedDoc } : r)));
      } else {
        const res = await api.post("/regulations", {
          publicationStatus: "PUBLISHED",
          ...formData,
        });
        const createdDoc = res.data?.data || res.data;
        setMessage(`Regulation ${formData.regulationCode} created successfully.`);
        if (createdDoc && createdDoc._id) {
          setRegulations((prev) => [createdDoc, ...prev]);
        }
      }

      setIsModalOpen(false);
      fetchRegulations();
    } catch (err: any) {
      console.error("Error saving regulation:", err);
      let errorMsg = "Failed to save regulation. Please check form fields.";
      
      const serverErrors = err.response?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length > 0) {
        errorMsg = serverErrors.map((e: any) => e.message || `${e.field}: Invalid input`).join(" • ");
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setModalError(errorMsg);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/regulations/${deleteTarget._id}`);
      setMessage(`Regulation ${deleteTarget.regulationCode} deleted successfully.`);
      setRegulations((prev) => prev.filter((r) => r._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err: any) {
      console.error("Error deleting regulation:", err);
      setMessage(`Error: ${err.response?.data?.message || "Failed to delete regulation."}`);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-6 animate-in fade-in duration-200 p-1 sm:p-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SectionHeader
          kicker="Compliance Administration CMS"
          title="Manage Regulations"
          description="Create, update and maintain verified regulatory framework information used across EasiTex."
        />
        <Button
          variant="primary"
          onClick={handleOpenAddModal}
          className="text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)] font-bold shadow-2xs"
          icon={<Plus className="w-4 h-4" />}
        >
          Add Regulation
        </Button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-[var(--r-lg)] flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{message}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-emerald-700 hover:text-emerald-950 cursor-pointer">
            ✕
          </button>
        </div>
      )}

      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <Card className="p-4 bg-white border border-[var(--border-dk)] text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#5a6e5c]">Total Regulations</span>
          <p className="text-2xl font-bold font-serif-display text-[var(--ink)]">{totalCount}</p>
        </Card>
        <Card className="p-4 bg-emerald-50/50 border border-emerald-200 text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">In Force</span>
          <p className="text-2xl font-bold font-serif-display text-emerald-900">{inForceCount}</p>
        </Card>
        <Card className="p-4 bg-blue-50/50 border border-blue-200 text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Upcoming</span>
          <p className="text-2xl font-bold font-serif-display text-blue-900">{upcomingCount}</p>
        </Card>
        <Card className="p-4 bg-amber-50/50 border border-amber-200 text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Proposed</span>
          <p className="text-2xl font-bold font-serif-display text-amber-900">{proposedCount}</p>
        </Card>
        <Card className="p-4 bg-purple-50/50 border border-purple-200 text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">Guidance</span>
          <p className="text-2xl font-bold font-serif-display text-purple-900">{guidanceCount}</p>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-2xs">
        <div className="flex-1 flex items-center gap-2 bg-[var(--cream)] px-3 py-1.5 rounded border border-[var(--border-dk)]">
          <Search className="w-4 h-4 text-[#8a9e8c]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search regulations by code, title, or category (e.g. ESPR, PPWR, Packaging)..."
            className="flex-1 bg-transparent text-xs text-[var(--ink)] focus:outline-none placeholder:text-[#8a9e8c]"
          />
        </div>
        <div className="shrink-0 flex items-center text-xs font-semibold text-[var(--ink)] px-2">
          Total Frameworks: {filteredRegulations.length}
        </div>
      </div>

      {/* Regulation Table */}
      <Card className="p-0 overflow-hidden border border-[var(--border-dk)] shadow-2xs">
        {loading ? (
          <div className="p-12 text-center">
            <Spinner size={24} />
          </div>
        ) : filteredRegulations.length === 0 ? (
          <div className="p-12 text-center text-xs text-[#5a6e5c]">
            <Scale className="w-8 h-8 text-[#8a9e8c] mx-auto mb-2" />
            <p>No regulations match your search query.</p>
          </div>
        ) : (
          <div className="w-full overflow-hidden">
            <table className="w-full table-fixed text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-dk)] text-[10px] uppercase font-bold tracking-wider text-[#5a6e5c] bg-[var(--cream)]/60">
                  <th className="p-3.5 w-[26%]">Regulation</th>
                  <th className="p-3.5 w-[9%]">Jurisdiction</th>
                  <th className="p-3.5 w-[17%]">Category</th>
                  <th className="p-3.5 w-[14%]">Status</th>
                  <th className="p-3.5 w-[16%]">Scope</th>
                  <th className="p-3.5 w-[18%] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)] bg-white">
                {filteredRegulations.map((reg) => (
                  <tr
                    key={reg._id}
                    onClick={() => navigate(`/regulations/${encodeURIComponent(reg.regulationCode)}`)}
                    className="hover:bg-[var(--cream)]/30 transition-colors cursor-pointer"
                  >
                    <td className="p-3.5">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-[var(--ink)] text-xs truncate">{reg.regulationCode}</span>
                        {reg.shortTitle && (
                          <span className="text-[10px] font-semibold text-[var(--gold)] shrink-0">
                            ({reg.shortTitle})
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-[#5a6e5c] text-[11px] mt-0.5 truncate">{reg.title}</p>
                    </td>
                    <td className="p-3.5 font-bold text-[#5a6e5c] truncate">
                      {reg.jurisdiction}
                    </td>
                    <td className="p-3.5 text-[#5a6e5c] truncate">
                      {reg.category || "General"}
                    </td>
                    <td className="p-3.5">
                      <RegulationStatusBadge status={reg.status || reg.regulatoryStatus} />
                    </td>
                    <td className="p-3.5 text-[#8a9e8c] text-[11px] truncate">
                      {reg.scope || reg.summary}
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap space-x-1.5" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditModal(reg);
                        }}
                        className="!py-1 !px-2 text-[10px] font-semibold"
                        icon={<Edit3 className="w-3 h-3" />}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(reg);
                        }}
                        className="!py-1 !px-2 text-rose-700 border-rose-200 hover:bg-rose-50 text-[10px] font-semibold"
                        icon={<Trash2 className="w-3 h-3" />}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <Card className="max-w-md w-full p-6 space-y-4 border-2 border-rose-300 shadow-xl bg-white relative">
            <div className="flex items-center gap-3 text-rose-700">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-serif-display text-lg font-bold text-[var(--ink)]">Delete {deleteTarget.regulationCode}?</h3>
            </div>
            <p className="text-xs text-[#5a6e5c] leading-relaxed">
              This regulation is currently used by the Compliance Assessment engine and AI Knowledge Base. Deleting it may affect existing references.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setDeleteTarget(null)} className="text-xs">
                Cancel
              </Button>
              <Button type="button" variant="primary" onClick={handleDeleteConfirm} className="text-xs bg-rose-700 text-white hover:bg-rose-800">
                Confirm Delete
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Add / Edit Regulation CMS Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="max-w-3xl w-full bg-white rounded-[var(--r-lg)] shadow-xl border border-[var(--border-dk)] my-8 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 bg-[var(--cream)]/60 border-b border-[var(--border-dk)] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">Admin Regulation CMS</span>
                <h3 className="font-serif-display text-lg text-[var(--ink)] font-bold">
                  {editingReg ? `Edit Regulation: ${editingReg.regulationCode}` : "Add New Regulation"}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[#5a6e5c] hover:text-[var(--ink)] text-lg cursor-pointer">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRegulation} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {modalError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-[var(--r)] flex items-start justify-between gap-2 shadow-2xs animate-in fade-in duration-150">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-rose-950">Submission Failed — Please check the details below:</span>
                      <span className="leading-relaxed block mt-0.5 text-rose-800">{modalError}</span>
                    </div>
                  </div>
                  <button type="button" onClick={() => setModalError(null)} className="text-rose-700 hover:text-rose-950 font-bold text-sm cursor-pointer shrink-0">
                    ✕
                  </button>
                </div>
              )}

              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#5a6e5c] border-b pb-1">1. Basic Information</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Regulation Code *</label>
                    <input
                      type="text"
                      required
                      value={formData.regulationCode}
                      onChange={(e) => setFormData({ ...formData, regulationCode: e.target.value })}
                      placeholder="e.g. EU-2024-ESPR"
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Short Title</label>
                    <input
                      type="text"
                      value={formData.shortTitle || ""}
                      onChange={(e) => setFormData({ ...formData, shortTitle: e.target.value })}
                      placeholder="e.g. ESPR"
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Status *</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none cursor-pointer"
                    >
                      <option value="In Force">In Force</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Proposed">Proposed</option>
                      <option value="Guidance">Guidance</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Official Legal Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Full official title..."
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-[var(--ink)] mb-1">Jurisdiction *</label>
                      <select
                        value={formData.jurisdiction}
                        onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value as any })}
                        className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none cursor-pointer"
                      >
                        <option value="EU">EU</option>
                        <option value="USA">USA</option>
                        <option value="UK">UK</option>
                        <option value="GLOBAL">GLOBAL</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-[var(--ink)] mb-1">Category</label>
                      <input
                        type="text"
                        value={formData.category || ""}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        placeholder="e.g. Ecodesign"
                        className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[var(--ink)] mb-1">Scope *</label>
                  <input
                    type="text"
                    required
                    value={formData.scope || ""}
                    onChange={(e) => setFormData({ ...formData, scope: e.target.value })}
                    placeholder="Who/what this regulation applies to..."
                    className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[var(--ink)] mb-1">Executive Summary *</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value, description: e.target.value })}
                    placeholder="High level overview summary..."
                    className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                  />
                </div>
              </div>

              {/* Requirements Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b pb-1">
                  <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#5a6e5c]">2. Specific Requirements ({formData.requirements?.length || 0})</h4>
                  <button
                    type="button"
                    onClick={handleAddRequirement}
                    className="text-[11px] font-bold text-[var(--gold)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    + Add Requirement
                  </button>
                </div>

                {(formData.requirements || []).map((req, i) => (
                  <div key={i} className="p-3 bg-[var(--cream)]/40 border border-[var(--border-dk)] rounded space-y-2 relative">
                    <button
                      type="button"
                      onClick={() => handleRemoveRequirement(i)}
                      className="absolute top-2 right-2 text-rose-600 hover:text-rose-800 text-xs cursor-pointer font-bold"
                    >
                      Remove
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-[var(--ink)] mb-0.5">Requirement Title *</label>
                        <input
                          type="text"
                          required
                          value={req.title}
                          onChange={(e) => {
                            const updated = [...(formData.requirements || [])];
                            updated[i].title = e.target.value;
                            setFormData({ ...formData, requirements: updated });
                          }}
                          placeholder="e.g. Digital Product Passport"
                          className="w-full p-1.5 bg-white border rounded text-xs"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-[var(--ink)] mb-0.5">Applicability</label>
                        <input
                          type="text"
                          value={req.applicability || ""}
                          onChange={(e) => {
                            const updated = [...(formData.requirements || [])];
                            updated[i].applicability = e.target.value;
                            setFormData({ ...formData, requirements: updated });
                          }}
                          placeholder="e.g. Products covered by delegated acts"
                          className="w-full p-1.5 bg-white border rounded text-xs"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-bold text-[var(--ink)] mb-0.5">Description *</label>
                      <input
                        type="text"
                        required
                        value={req.description}
                        onChange={(e) => {
                          const updated = [...(formData.requirements || [])];
                          updated[i].description = e.target.value;
                          setFormData({ ...formData, requirements: updated });
                        }}
                        placeholder="Obligation details..."
                        className="w-full p-1.5 bg-white border rounded text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Source Details */}
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-[10px] text-[#5a6e5c] border-b pb-1">3. Official Source Citation</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Source Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.source?.name || ""}
                      onChange={(e) => setFormData({
                        ...formData,
                        source: { ...(formData.source || { url: "", documentTitle: "" }), name: e.target.value },
                        officialSource: e.target.value,
                      })}
                      placeholder="e.g. EUR-Lex"
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Official URL *</label>
                    <input
                      type="url"
                      required
                      value={formData.source?.url || ""}
                      onChange={(e) => setFormData({
                        ...formData,
                        source: { ...(formData.source || { name: "", documentTitle: "" }), url: e.target.value },
                      })}
                      placeholder="https://eur-lex.europa.eu/..."
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[var(--ink)] mb-1">Legal Identifier</label>
                    <input
                      type="text"
                      value={formData.source?.legalIdentifier || ""}
                      onChange={(e) => setFormData({
                        ...formData,
                        source: { ...(formData.source || { name: "", url: "" }), legalIdentifier: e.target.value },
                      })}
                      placeholder="e.g. EU 2024/1781"
                      className="w-full p-2 bg-[var(--cream)] border rounded text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-[var(--border-dk)] flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" className="text-xs bg-[var(--gold)] text-[var(--ink)] font-bold hover:bg-[var(--gold-lt)]">
                  Save Regulation
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
