import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  QrCode, Leaf, Globe, Shield, CheckCircle2, Cloud,
  Droplets, Zap, Package, ExternalLink, Award, Recycle, AlertCircle,
  Wrench, MapPin, Factory
} from "lucide-react";
import { dppService } from "../services/dppService";
import type { DPPPublicView } from "../services/dppService";
import { Spinner } from "../components/ui/CommonUI";

// ─── PUBLIC PASSPORT PAGE ────────────────────────────────────────────────────
// No authentication required. Accessed via QR code scan.
// Clean, trustworthy design for customers, regulators, and business partners.

export const PublicPassportPage: React.FC = () => {
  const { passportNumber } = useParams<{ passportNumber: string }>();
  const [passport, setPassport] = useState<DPPPublicView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!passportNumber) return;
    setIsLoading(true);
    dppService
      .getPublicPassport(passportNumber)
      .then(setPassport)
      .catch((err) => setError(err.response?.data?.message || "Passport not found."))
      .finally(() => setIsLoading(false));
  }, [passportNumber]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--cream)] flex flex-col items-center justify-center gap-4">
        <Spinner size={40} />
        <p className="text-sm text-[#5a6e5c] animate-pulse">Loading Digital Product Passport…</p>
      </div>
    );
  }

  if (error || !passport) {
    return (
      <div className="min-h-screen bg-[var(--cream)] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[rgba(231,76,60,0.10)] flex items-center justify-center mb-4">
          <QrCode className="w-8 h-8 text-[var(--danger,#E74C3C)]" />
        </div>
        <h1 className="font-serif-display text-2xl text-[var(--ink)] mb-2">Passport Not Found</h1>
        <p className="text-sm text-[#5a6e5c] max-w-sm">{error || "This passport link may be invalid or expired."}</p>
        <p className="text-xs text-[var(--mute)] mt-4 font-mono">{passportNumber}</p>
      </div>
    );
  }

  const sm = passport.sustainabilityMetrics;
  const circ = passport.circularity;

  const impactColor = {
    LOW: { text: "text-[#27AE60]", bg: "bg-[rgba(39,174,96,0.12)]" },
    MEDIUM: { text: "text-[var(--warning,#F39C12)]", bg: "bg-[rgba(243,156,18,0.12)]" },
    HIGH: { text: "text-[var(--danger,#E74C3C)]", bg: "bg-[rgba(231,76,60,0.12)]" },
  }[sm?.impactRating || "LOW"] ?? { text: "text-[#27AE60]", bg: "bg-[rgba(39,174,96,0.12)]" };

  return (
    <div className="min-h-screen bg-[var(--cream)]">
      {/* ── NAV ── */}
      <nav className="bg-[var(--ink)] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[var(--r)] bg-[rgba(201,168,76,0.2)] flex items-center justify-center">
            <QrCode className="w-4 h-4 text-[var(--gold)]" />
          </div>
          <div>
            <p className="text-[var(--parchment)] font-serif-display text-sm leading-tight">EasiTex</p>
            <p className="text-[var(--mute)] text-[10px]">Digital Product Passport</p>
          </div>
        </div>
        <span className="text-[10px] font-mono text-[rgba(255,255,255,0.4)]">{passport.passportNumber}</span>
      </nav>

      {/* ── HERO HEADER ── */}
      <div className="bg-gradient-to-br from-[var(--ink)] to-[var(--ink-mid)] px-6 pt-12 pb-20">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.3)] text-[var(--gold)] text-[10px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-6">
            <Shield className="w-3 h-3" />EU ESPR Digital Product Passport
          </div>
          <div className="w-20 h-20 rounded-[var(--r-lg)] bg-[rgba(255,255,255,0.08)] flex items-center justify-center mx-auto mb-5 border border-[rgba(255,255,255,0.1)]">
            <QrCode className="w-10 h-10 text-[var(--gold)]" />
          </div>
          <h1 className="font-serif-display text-3xl md:text-4xl text-white mb-2">{passport.productName}</h1>
          <p className="text-[rgba(255,255,255,0.6)] text-sm mb-4">{passport.brand} · {passport.category}</p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.8)] text-[10px] font-mono px-3 py-1 rounded-full">{passport.passportNumber}</span>
            {passport.complianceStatus && (
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${passport.complianceStatus === "COMPLIANT" ? "bg-[rgba(39,174,96,0.2)] text-[#5ade8c]" : "bg-[rgba(243,156,18,0.2)] text-[var(--gold)]"}`}>
                {passport.complianceStatus.replace("_", " ")}
              </span>
            )}
            {sm?.impactRating && (
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${impactColor.bg} ${impactColor.text}`}>
                {sm.impactRating} Environmental Impact
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="max-w-3xl mx-auto px-4 -mt-10 pb-20 space-y-6">

        {/* ── Manufacturer Card ── */}
        <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Factory className="w-4 h-4 text-[var(--gold)]" />
            <h2 className="font-serif-display text-lg text-[var(--ink)]">Manufacturer</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Company</p>
              <p className="text-sm font-semibold text-[var(--ink)]">{passport.companyName || "—"}</p>
            </div>
            <div>
              <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Location</p>
              <p className="text-sm font-semibold text-[var(--ink)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[var(--sage)]" />{passport.countryOfOrigin || passport.manufacturerAddress || "—"}
              </p>
            </div>
            {passport.website && (
              <div>
                <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Website</p>
                <a href={passport.website} target="_blank" rel="noopener noreferrer" className="text-sm text-[var(--sage)] hover:text-[var(--ink)] flex items-center gap-1">
                  {passport.website}<ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
            {passport.batchNumber && (
              <div>
                <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Batch</p>
                <p className="text-sm font-mono text-[var(--ink)]">{passport.batchNumber}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Material Composition ── */}
        {passport.materials && passport.materials.length > 0 && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-5">
              <Leaf className="w-4 h-4 text-[var(--sage)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Material Composition</h2>
            </div>
            <div className="space-y-4">
              {passport.materials.map((m, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-semibold text-[var(--ink)]">{m.materialName}</span>
                    <div className="flex items-center gap-3">
                      {m.recycledContent !== undefined && m.recycledContent > 0 && (
                        <span className="text-[10px] font-medium bg-[rgba(122,158,126,0.12)] text-[var(--sage)] px-2 py-0.5 rounded-full">{m.recycledContent}% Recycled</span>
                      )}
                      <span className="text-sm font-bold text-[var(--gold)]">{m.percentage}%</span>
                    </div>
                  </div>
                  <div className="w-full bg-[rgba(28,43,30,0.08)] rounded-full h-2">
                    <div className="h-2 rounded-full bg-gradient-to-r from-[var(--sage)] to-[var(--gold)] transition-all duration-700" style={{ width: `${m.percentage}%` }} />
                  </div>
                  {m.countryOfOrigin && (
                    <p className="text-[10px] text-[#5a6e5c] mt-1 flex items-center gap-1"><Globe className="w-3 h-3" />Origin: {m.countryOfOrigin}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Environmental Metrics ── */}
        {sm && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-5">
              <Cloud className="w-4 h-4 text-[var(--sage)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Environmental Impact</h2>
              <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full ${impactColor.bg} ${impactColor.text}`}>{sm.impactRating}</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Carbon Footprint", value: sm.carbonFootprint, unit: "kg CO₂e", icon: <Cloud className="w-4 h-4" />, color: "text-[var(--ink-mid)]", bg: "bg-[rgba(28,43,30,0.06)]" },
                { label: "Water Footprint", value: sm.waterFootprint, unit: "L", icon: <Droplets className="w-4 h-4" />, color: "text-blue-500", bg: "bg-blue-50" },
                { label: "Energy Use", value: sm.energyConsumption, unit: "kWh", icon: <Zap className="w-4 h-4" />, color: "text-[var(--warning,#F39C12)]", bg: "bg-[rgba(243,156,18,0.10)]" },
                { label: "Waste Generated", value: sm.wasteGeneration, unit: "kg", icon: <Package className="w-4 h-4" />, color: "text-[var(--mute)]", bg: "bg-[rgba(28,43,30,0.06)]" },
              ].map(({ label, value, unit, icon, color, bg }) => (
                <div key={label} className={`${bg} rounded-[var(--r-lg)] p-4`}>
                  <div className={`${color} mb-2`}>{icon}</div>
                  <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">{label}</p>
                  <p className="text-xl font-bold text-[var(--ink)]">
                    {value?.toFixed(2)}
                    <span className="text-xs font-normal text-[#5a6e5c] ml-1">{unit}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Certifications ── */}
        {passport.certifications && passport.certifications.length > 0 && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-4 h-4 text-[var(--gold)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Certifications</h2>
            </div>
            <div className="space-y-3">
              {passport.certifications.map((cert, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] border border-[var(--border-dk)]">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${cert.status === "ACTIVE" ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : "bg-[rgba(231,76,60,0.10)] text-[var(--danger,#E74C3C)]"}`}>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[var(--ink)]">{cert.name}</p>
                    <p className="text-xs text-[#5a6e5c]">{cert.issuedBy}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cert.status === "ACTIVE" ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : "bg-[rgba(231,76,60,0.10)] text-[var(--danger,#E74C3C)]"}`}>
                    {cert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Compliance Status ── */}
        {passport.complianceStatus && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-[var(--sage)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Regulatory Compliance</h2>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${passport.complianceStatus === "COMPLIANT" ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : passport.complianceStatus === "PARTIALLY_COMPLIANT" ? "bg-[rgba(243,156,18,0.12)] text-[var(--warning,#F39C12)]" : "bg-[rgba(231,76,60,0.10)] text-[var(--danger,#E74C3C)]"}`}>
                {passport.complianceStatus === "COMPLIANT" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span className="text-sm font-semibold">{passport.complianceStatus.replace(/_/g, " ")}</span>
              </div>
            </div>
            {passport.applicableRegulations && passport.applicableRegulations.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {passport.applicableRegulations.map((reg, i) => (
                  <span key={i} className="text-[10px] font-medium bg-[rgba(52,152,219,0.10)] text-[#1a5276] px-2.5 py-1 rounded-full">
                    {typeof reg === "string" ? reg : (reg as any).regulation || (reg as any).code}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Supply Chain ── */}
        {passport.suppliers && passport.suppliers.length > 0 && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-4 h-4 text-[var(--sage)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Supply Chain</h2>
            </div>
            <div className="space-y-3">
              {passport.suppliers.map((s, i) => (
                <div key={i} className="flex items-center gap-4 p-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] border border-[var(--border-dk)]">
                  <Globe className="w-5 h-5 text-[var(--sage)] flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[var(--ink)]">{s.supplierName}</p>
                    <p className="text-xs text-[#5a6e5c]">{s.country} · {s.materialSupplied}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.certified && <span className="text-[10px] font-medium bg-[rgba(122,158,126,0.12)] text-[var(--sage)] px-2 py-0.5 rounded-full">Certified</span>}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.traceabilityLevel === "FULL" ? "bg-[rgba(39,174,96,0.12)] text-[#27AE60]" : s.traceabilityLevel === "PARTIAL" ? "bg-[rgba(243,156,18,0.12)] text-[var(--warning,#F39C12)]" : "bg-[rgba(231,76,60,0.10)] text-[var(--danger,#E74C3C)]"}`}>
                      {s.traceabilityLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Circularity ── */}
        {circ && (
          <div className="bg-white rounded-[var(--r-lg)] shadow-sm border border-[var(--border-dk)] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Recycle className="w-4 h-4 text-[var(--sage)]" />
              <h2 className="font-serif-display text-lg text-[var(--ink)]">Circularity</h2>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)]">
                <Wrench className={`w-6 h-6 mx-auto mb-1 ${circ.repairable ? "text-[#27AE60]" : "text-[var(--mute)]"}`} />
                <p className="text-[10px] text-[var(--mute)]">Repairable</p>
                <p className="text-xs font-semibold text-[var(--ink)]">{circ.repairable ? "Yes" : "No"}</p>
              </div>
              <div className="text-center p-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)]">
                <Recycle className={`w-6 h-6 mx-auto mb-1 ${circ.recyclable ? "text-[#27AE60]" : "text-[var(--mute)]"}`} />
                <p className="text-[10px] text-[var(--mute)]">Recyclable</p>
                <p className="text-xs font-semibold text-[var(--ink)]">{circ.recyclable ? "Yes" : "No"}</p>
              </div>
              <div className="text-center p-3 bg-[rgba(28,43,30,0.03)] rounded-[var(--r)]">
                <Leaf className="w-6 h-6 mx-auto mb-1 text-[var(--gold)]" />
                <p className="text-[10px] text-[var(--mute)]">Recycled Content</p>
                <p className="text-xs font-semibold text-[var(--gold)]">{circ.recycledContent}%</p>
              </div>
            </div>
            {circ.reuseInstructions && (
              <p className="text-xs text-[#5a6e5c] mb-2"><span className="font-semibold text-[var(--ink)]">Reuse: </span>{circ.reuseInstructions}</p>
            )}
            {circ.disposalInstructions && (
              <p className="text-xs text-[#5a6e5c]"><span className="font-semibold text-[var(--ink)]">Dispose: </span>{circ.disposalInstructions}</p>
            )}
          </div>
        )}

        {/* ── QR Metadata Footer ── */}
        <div className="bg-[rgba(28,43,30,0.04)] border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 text-center">
          <div className="flex items-center justify-center mb-4">
            {passport.qrCode ? (
              <img src={passport.qrCode} alt="DPP QR Code" className="w-32 h-32 rounded-[var(--r)] border-4 border-white shadow-sm mx-auto" />
            ) : (
              <div className="w-32 h-32 rounded-[var(--r)] bg-white border border-[var(--border-dk)] flex items-center justify-center mx-auto">
                <QrCode className="w-14 h-14 text-[var(--border-dk)]" />
              </div>
            )}
          </div>
          <p className="text-xs font-mono text-[var(--mute)] mb-1">{passport.passportNumber}</p>
          <p className="text-[10px] text-[var(--mute)]">
            This Digital Product Passport is issued and verified by EasiTex Sustainability Platform.<br />
            Scan to access the latest version of this passport.
          </p>
          <div className="mt-4 pt-4 border-t border-[var(--border-dk)]">
            <p className="text-[10px] text-[var(--mute)]">
              Powered by <strong className="text-[var(--ink)]">EasiTex</strong> · EU ESPR Digital Product Passport Standard · {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
