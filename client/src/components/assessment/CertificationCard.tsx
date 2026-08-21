import React, { useState } from "react";
import { Award, Plus, Trash2 } from "lucide-react";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import type { CertificationItem } from "../../services/assessmentService";

interface CertificationCardProps {
  certifications: CertificationItem[];
  onAdd: (cert: CertificationItem) => void;
  onRemove: (index: number) => void;
}

export const CertificationCard: React.FC<CertificationCardProps> = ({
  certifications,
  onAdd,
  onRemove,
}) => {
  const [name, setName] = useState("GOTS");
  const [customName, setCustomName] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "EXPIRED" | "IN_PROGRESS" | "PENDING">("ACTIVE");
  const [certificateNumber, setCertificateNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name === "OTHER" ? (customName.trim() || "Other Certification") : name;
    if (!finalName) return;

    onAdd({
      name: finalName,
      status,
      certificateNumber: certificateNumber || null,
      expiryDate: expiryDate || null,
    });

    setCustomName("");
    setCertificateNumber("");
    setExpiryDate("");
  };

  return (
    <div className="space-y-6">
      {/* Existing Certification Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {certifications.map((c, idx) => (
          <div
            key={idx}
            className="p-4 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] flex items-start justify-between shadow-xs hover:border-[var(--sage)] transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-50 text-[var(--gold)] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h5 className="font-semibold text-sm text-[var(--ink)]">{c.name}</h5>
                  <Badge variant={c.status === "ACTIVE" ? "success" : "warning"}>{c.status}</Badge>
                </div>
                {c.certificateNumber && (
                  <p className="text-xs text-[#5a6e5c]">Cert #: {c.certificateNumber}</p>
                )}
                {c.expiryDate && (
                  <p className="text-xs text-[#5a6e5c]">Expires: {c.expiryDate}</p>
                )}
              </div>
            </div>
            <button
              onClick={() => onRemove(idx)}
              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
              title="Remove Certification"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Add New Certification Form */}
      <div className="p-5 bg-[var(--cream)] border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-4">
        <h5 className="font-serif-display text-sm font-semibold text-[var(--ink)] flex items-center gap-2">
          <Plus className="w-4 h-4 text-[var(--gold)]" /> Add Enterprise Certification
        </h5>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Certification Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            options={[
              { label: "GOTS (Global Organic Textile Standard)", value: "GOTS" },
              { label: "OEKO-TEX Standard 100", value: "OEKO-TEX Standard 100" },
              { label: "GRS (Global Recycled Standard)", value: "GRS" },
              { label: "ISO 14001 Environmental Management", value: "ISO 14001" },
              { label: "ISO 9001 Quality Management", value: "ISO 9001" },
              { label: "SA8000 Social Accountability", value: "SA8000" },
              { label: "Fair Trade Certified", value: "Fair Trade" },
              { label: "Better Cotton Initiative (BCI)", value: "BCI" },
              { label: "Other Certification / Standard", value: "OTHER" },
            ]}
          />

          {name === "OTHER" && (
            <Input
              label="Custom Certification Name *"
              placeholder="e.g. Bluesign System Partner"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              required
            />
          )}

          <Select
            label="Audit Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as any)}
            options={[
              { label: "Active", value: "ACTIVE" },
              { label: "In Progress", value: "IN_PROGRESS" },
              { label: "Pending Audit", value: "PENDING" },
              { label: "Expired", value: "EXPIRED" },
            ]}
          />

          <Input
            label="Certificate Number"
            placeholder="GOTS-2026-8812"
            value={certificateNumber}
            onChange={(e) => setCertificateNumber(e.target.value)}
          />

          <Input
            label="Expiry Date"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>

        <Button type="button" variant="secondary" onClick={handleAdd} className="w-full text-xs">
          + Add Certification to Profile
        </Button>
      </div>
    </div>
  );
};
