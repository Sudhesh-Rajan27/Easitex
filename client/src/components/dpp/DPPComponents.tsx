import React from "react";
import {
  QrCode, Leaf, Shield, Globe, Package, CheckCircle2, XCircle,
  AlertCircle, Clock
} from "lucide-react";
import type { DPPPassport } from "../../services/dppService";
import { Badge } from "../ui/Badge";
import type { BadgeVariant } from "../ui/Badge";

// ─── Passport Status Badge ──────────────────────────────────────────────────

interface StatusBadgeProps { status: string; className?: string; }

export const PassportStatusBadge: React.FC<StatusBadgeProps> = ({ status, className = "" }) => {
  const map: Record<string, { variant: BadgeVariant; label: string }> = {
    ACTIVE: { variant: "success", label: "Active" },
    DRAFT: { variant: "warning", label: "Draft" },
    ARCHIVED: { variant: "neutral", label: "Archived" },
    COMPLIANT: { variant: "success", label: "Compliant" },
    PARTIALLY_COMPLIANT: { variant: "warning", label: "Partially Compliant" },
    NON_COMPLIANT: { variant: "danger", label: "Non-Compliant" },
    NEEDS_IMPROVEMENT: { variant: "warning", label: "Needs Improvement" },
    ACTIVE_CERT: { variant: "success", label: "Active" },
    EXPIRED: { variant: "danger", label: "Expired" },
    PENDING: { variant: "info", label: "Pending" },
  };
  const entry = map[status] ?? { variant: "neutral" as BadgeVariant, label: status };
  return <Badge variant={entry.variant} className={className}>{entry.label}</Badge>;
};

// ─── Impact Rating Badge ────────────────────────────────────────────────────

export const ImpactBadge: React.FC<{ rating?: string }> = ({ rating }) => {
  if (!rating) return null;
  const map: Record<string, BadgeVariant> = { LOW: "success", MEDIUM: "warning", HIGH: "danger" };
  return <Badge variant={map[rating] ?? "neutral"}>{rating} Impact</Badge>;
};

// ─── Passport Dashboard Card ────────────────────────────────────────────────

interface PassportCardProps {
  passport: DPPPassport;
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

export const PassportCard: React.FC<PassportCardProps> = ({ passport, onView, onDelete }) => (
  <div
    onClick={() => onView(passport._id)}
    className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
  >
    <div className="flex items-start justify-between gap-3 mb-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[var(--r)] bg-[rgba(201,168,76,0.12)] flex items-center justify-center flex-shrink-0">
          <QrCode className="w-5 h-5 text-[var(--gold)]" />
        </div>
        <div>
          <p className="font-semibold text-sm text-[var(--ink)] leading-tight group-hover:text-[var(--gold)] transition-colors">
            {passport.productName}
          </p>
          <p className="text-xs text-[#5a6e5c] mt-0.5 font-mono">{passport.passportNumber}</p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2 mb-4">
      <div>
        <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Category</p>
        <p className="text-xs text-[var(--ink)] font-medium">{passport.category || "—"}</p>
      </div>
      <div>
        <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">Brand</p>
        <p className="text-xs text-[var(--ink)] font-medium">{passport.brand || "—"}</p>
      </div>
      <div>
        <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">SKU</p>
        <p className="text-xs text-[var(--ink)] font-mono">{passport.sku || "—"}</p>
      </div>
      <div>
        <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">GTIN</p>
        <p className="text-xs text-[var(--ink)] font-mono">{passport.gtin || "—"}</p>
      </div>
    </div>

    <div className="flex items-center gap-2 pt-3 border-t border-[var(--border-dk)]" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => onView(passport._id)}
        className="flex-1 text-xs font-medium text-[var(--sage)] hover:text-[var(--ink)] py-1 text-center transition-colors"
      >
        View Passport
      </button>
      <span className="w-px h-4 bg-[var(--border-dk)]" />
      <button
        onClick={() => onDelete(passport._id)}
        className="flex-1 text-xs font-medium text-[var(--danger,#E74C3C)] hover:text-red-700 py-1 text-center transition-colors"
      >
        Delete
      </button>
    </div>
  </div>
);

// ─── Sustainability Metric Card ─────────────────────────────────────────────

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  color?: string;
  bgColor?: string;
}

export const EnvMetricCard: React.FC<MetricCardProps> = ({ label, value, unit, icon, color = "text-[var(--sage)]", bgColor = "bg-[rgba(122,158,126,0.10)]" }) => (
  <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-[var(--r)] ${bgColor} ${color} flex items-center justify-center flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide mb-0.5">{label}</p>
      <p className="text-xl font-bold text-[var(--ink)] leading-tight">
        {typeof value === "number" ? value.toFixed(2) : value}
        {unit && <span className="text-xs font-normal text-[#5a6e5c] ml-1">{unit}</span>}
      </p>
    </div>
  </div>
);

// ─── Material Card ──────────────────────────────────────────────────────────

interface MaterialCardProps {
  name: string;
  percentage: number;
  origin?: string;
  recycledContent?: number;
}

export const MaterialCard: React.FC<MaterialCardProps> = ({ name, percentage, origin, recycledContent }) => (
  <div className="bg-[rgba(28,43,30,0.03)] rounded-[var(--r)] p-4 border border-[var(--border-dk)]">
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <Leaf className="w-3.5 h-3.5 text-[var(--sage)]" />
        <span className="text-sm font-semibold text-[var(--ink)]">{name || "Material"}</span>
      </div>
      <span className="text-sm font-bold text-[var(--gold)]">{percentage}%</span>
    </div>
    <div className="w-full bg-[var(--border-dk)] rounded-full h-1.5 mb-2">
      <div
        className="h-1.5 rounded-full bg-gradient-to-r from-[var(--sage)] to-[var(--gold)]"
        style={{ width: `${Math.min(100, percentage)}%` }}
      />
    </div>
    <div className="flex gap-4 text-[10px] text-[#5a6e5c]">
      {origin && <span><Globe className="w-3 h-3 inline mr-0.5" />{origin}</span>}
      {recycledContent !== undefined && recycledContent > 0 && (
        <span className="text-[var(--sage)] font-medium">{recycledContent}% Recycled</span>
      )}
    </div>
  </div>
);

// ─── Supplier Card ──────────────────────────────────────────────────────────

interface SupplierCardProps {
  name: string;
  country: string;
  material: string;
  certified: boolean;
  traceabilityLevel: string;
}

const traceabilityColor: Record<string, string> = {
  FULL: "text-[var(--success,#27AE60)] bg-[rgba(39,174,96,0.10)]",
  PARTIAL: "text-[var(--warning,#F39C12)] bg-[rgba(243,156,18,0.10)]",
  UNKNOWN: "text-[var(--danger,#E74C3C)] bg-[rgba(231,76,60,0.10)]",
};

export const SupplierCard: React.FC<SupplierCardProps> = ({ name, country, material, certified, traceabilityLevel }) => (
  <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r)] p-4">
    <div className="flex items-start justify-between mb-2">
      <div>
        <p className="text-sm font-semibold text-[var(--ink)]">{name}</p>
        <p className="text-xs text-[#5a6e5c] flex items-center gap-1 mt-0.5">
          <Globe className="w-3 h-3" />{country}
        </p>
      </div>
      <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${traceabilityColor[traceabilityLevel] || "text-[var(--mute)] bg-[rgba(28,43,30,0.06)]"}`}>
        {traceabilityLevel}
      </span>
    </div>
    <p className="text-xs text-[#5a6e5c] mb-2"><Package className="w-3 h-3 inline mr-1" />{material}</p>
    <div className="flex items-center gap-1">
      {certified ? (
        <><CheckCircle2 className="w-3.5 h-3.5 text-[var(--success,#27AE60)]" /><span className="text-[10px] text-[var(--success,#27AE60)] font-medium">Certified</span></>
      ) : (
        <><XCircle className="w-3.5 h-3.5 text-[var(--mute)]" /><span className="text-[10px] text-[var(--mute)]">No Certification</span></>
      )}
    </div>
  </div>
);

// ─── Certification Card ─────────────────────────────────────────────────────

interface CertCardProps {
  name: string;
  issuedBy: string;
  expiryDate?: string;
  status: string;
}

export const CertificationCard: React.FC<CertCardProps> = ({ name, issuedBy, expiryDate, status }) => {
  const Icon = status === "ACTIVE" ? CheckCircle2 : status === "EXPIRED" ? XCircle : AlertCircle;
  const color = status === "ACTIVE" ? "text-[var(--success,#27AE60)]" : status === "EXPIRED" ? "text-[var(--danger,#E74C3C)]" : "text-[var(--warning,#F39C12)]";
  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r)] p-4 flex items-start gap-3">
      <div className={`w-9 h-9 rounded-full bg-[rgba(28,43,30,0.05)] flex items-center justify-center flex-shrink-0 ${color}`}>
        <Shield className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--ink)] leading-tight">{name}</p>
        <p className="text-xs text-[#5a6e5c] mt-0.5">{issuedBy}</p>
        {expiryDate && (
          <p className="text-[10px] text-[var(--mute)] mt-1 flex items-center gap-1">
            <Clock className="w-3 h-3" />Expires: {new Date(expiryDate).toLocaleDateString()}
          </p>
        )}
      </div>
      <div className={`flex items-center gap-1 ${color}`}>
        <Icon className="w-3.5 h-3.5" />
        <span className="text-[10px] font-semibold">{status === "ACTIVE_CERT" ? "ACTIVE" : status}</span>
      </div>
    </div>
  );
};

// ─── QR Card ───────────────────────────────────────────────────────────────

interface QRCardProps {
  qrCode?: string;
  passportNumber: string;
  publicUrl?: string;
  onCopyLink: () => void;
  onPreviewPublic: () => void;
}

export const QRCard: React.FC<QRCardProps> = ({ qrCode, passportNumber, publicUrl, onCopyLink, onPreviewPublic }) => (
  <div className="bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.25)] rounded-[var(--r-lg)] p-6 text-center">
    <div className="flex items-center justify-center mb-4">
      {qrCode ? (
        <img
          src={qrCode}
          alt="Passport QR Code"
          className="w-40 h-40 rounded-[var(--r)] border-4 border-white shadow-md"
        />
      ) : (
        <div className="w-40 h-40 rounded-[var(--r)] bg-white border border-[var(--border-dk)] flex items-center justify-center">
          <QrCode className="w-16 h-16 text-[var(--border-dk)]" />
        </div>
      )}
    </div>
    <p className="text-sm font-semibold text-[var(--ink)] mb-1">Digital Product Passport</p>
    <p className="text-xs font-mono text-[var(--gold)] mb-4">{passportNumber}</p>
    {publicUrl && (
      <p className="text-[10px] text-[#5a6e5c] mb-4 break-all">{window.location.origin}{publicUrl}</p>
    )}
    <div className="flex flex-col gap-2">
      <button
        onClick={onCopyLink}
        className="w-full text-xs font-medium py-2 px-4 border border-[var(--border-dk)] rounded-[var(--r)] hover:bg-[rgba(28,43,30,0.05)] transition-colors"
      >
        Copy Passport Link
      </button>
      <button
        onClick={onPreviewPublic}
        className="w-full text-xs font-semibold py-2 px-4 bg-[var(--gold)] text-[var(--ink)] rounded-[var(--r)] hover:bg-[var(--gold-lt)] transition-colors"
      >
        Preview Public Passport
      </button>
    </div>
  </div>
);

// ─── DPP Summary Stat Card ──────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color?: string;
  bgColor?: string;
}

export const DPPStatCard: React.FC<StatCardProps> = ({ label, value, icon, color = "text-[var(--gold)]", bgColor = "bg-[rgba(201,168,76,0.10)]" }) => (
  <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-[var(--r)] ${bgColor} ${color} flex items-center justify-center flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="text-[10px] text-[var(--mute)] uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-[var(--ink)]">{value}</p>
    </div>
  </div>
);

// ─── DPP Wizard Stepper ─────────────────────────────────────────────────────

const WIZARD_STEPS = [
  "Product Info",
  "Manufacturer",
  "Materials",
  "Supply Chain",
  "Circularity",
  "Review",
];

export const DPPWizardStepper: React.FC<{ currentStep: number }> = ({ currentStep }) => (
  <div className="flex items-center gap-0 mb-8 overflow-x-auto pb-2">
    {WIZARD_STEPS.map((label, i) => {
      const stepNum = i + 1;
      const isActive = currentStep === stepNum;
      const isDone = currentStep > stepNum;
      return (
        <React.Fragment key={stepNum}>
          <div className={`flex flex-col items-center gap-1 min-w-[72px] ${isActive ? "opacity-100" : isDone ? "opacity-80" : "opacity-40"}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-200 ${
              isDone
                ? "border-[var(--sage)] bg-[var(--sage)] text-white"
                : isActive
                  ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--ink)]"
                  : "border-[var(--border-dk)] bg-white text-[var(--mute)]"
            }`}>
              {isDone ? <CheckCircle2 className="w-4 h-4" /> : stepNum}
            </div>
            <p className={`text-[9px] font-medium text-center whitespace-nowrap ${isActive ? "text-[var(--gold)]" : isDone ? "text-[var(--sage)]" : "text-[var(--mute)]"}`}>
              {label}
            </p>
          </div>
          {i < WIZARD_STEPS.length - 1 && (
            <div className={`flex-1 h-px min-w-[12px] mt-[-12px] ${currentStep > stepNum ? "bg-[var(--sage)]" : "bg-[var(--border-dk)]"}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Generating Modal ───────────────────────────────────────────────────────

export const DPPGeneratingModal: React.FC = () => {
  const [msgIdx, setMsgIdx] = React.useState(0);
  const messages = [
    "Preparing Product Information...",
    "Collecting Sustainability Metrics...",
    "Generating Digital Product Passport...",
    "Generating QR Code...",
    "Publishing Passport...",
  ];
  React.useEffect(() => {
    const t = setInterval(() => setMsgIdx((i) => (i + 1) % messages.length), 1400);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="fixed inset-0 bg-[rgba(28,43,30,0.75)] backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-[var(--r-lg)] p-10 flex flex-col items-center max-w-sm mx-4 shadow-2xl">
        <div className="relative w-20 h-20 mb-6">
          <div className="w-20 h-20 rounded-full border-4 border-[rgba(201,168,76,0.2)] border-t-[var(--gold)] animate-spin" />
          <QrCode className="w-8 h-8 text-[var(--gold)] absolute inset-0 m-auto" />
        </div>
        <h3 className="font-serif-display text-xl text-[var(--ink)] mb-2">Generating Passport</h3>
        <p className="text-sm text-[#5a6e5c] text-center animate-pulse">{messages[msgIdx]}</p>
        <div className="flex gap-1.5 mt-6">
          {messages.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i <= msgIdx ? "w-6 bg-[var(--gold)]" : "w-1.5 bg-[var(--border-dk)]"}`} />
          ))}
        </div>
      </div>
    </div>
  );
};
