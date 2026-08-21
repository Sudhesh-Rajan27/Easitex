import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, User, Building2, Check, ArrowRight, ArrowLeft } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { Select } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { useAuthStore } from "../../context/useAuthStore";

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, error, clearError } = useAuthStore();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<"NORMAL" | "COMPANY">("COMPANY");

  // Step 3 Profile Fields
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("Sustainable Textiles & Apparel");
  const [country, setCountry] = useState("Germany");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!fullName || !email || !password || !confirmPassword) {
      setFormError("Please fill out all required fields.");
      return;
    }
    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    setStep(2);
  };

  useEffect(() => {
    if (formError) {
      const timer = setTimeout(() => setFormError(""), 15000);
      return () => clearTimeout(timer);
    }
  }, [formError]);

  const handleStep2Next = () => {
    setStep(3);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    clearError();

    if (role === "COMPANY" && !companyName) {
      setFormError("Please enter your Company Name.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        fullName,
        email,
        password,
        role,
        companyName: role === "COMPANY" ? companyName : undefined,
        industry: role === "COMPANY" ? industry : undefined,
        country: role === "COMPANY" ? country : undefined,
      });
      navigate("/dashboard");
    } catch (err: any) {
      setFormError(err.message || "Registration failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--cream)]">
      <div className="w-full max-w-xl bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 shadow-xl">
        {/* Header Logo */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] font-bold">
            <Leaf className="w-5 h-5 fill-current" />
          </div>
          <span className="font-serif-display text-2xl text-[var(--ink)]">EasiTex</span>
        </div>

        {/* Stepper Progress */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-[var(--border-dk)]">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? "bg-[var(--gold)] text-[var(--ink)]" : "bg-gray-100 text-gray-400"}`}>
              1
            </div>
            <span className={`text-xs font-semibold ${step === 1 ? "text-[var(--ink)]" : "text-[#5a6e5c]"}`}>Personal</span>
          </div>
          <div className={`h-0.5 flex-1 mx-3 ${step >= 2 ? "bg-[var(--gold)]" : "bg-gray-200"}`} />
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? "bg-[var(--gold)] text-[var(--ink)]" : "bg-gray-100 text-gray-400"}`}>
              2
            </div>
            <span className={`text-xs font-semibold ${step === 2 ? "text-[var(--ink)]" : "text-[#5a6e5c]"}`}>Role</span>
          </div>
          <div className={`h-0.5 flex-1 mx-3 ${step >= 3 ? "bg-[var(--gold)]" : "bg-gray-200"}`} />
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step === 3 ? "bg-[var(--gold)] text-[var(--ink)]" : "bg-gray-100 text-gray-400"}`}>
              3
            </div>
            <span className={`text-xs font-semibold ${step === 3 ? "text-[var(--ink)]" : "text-[#5a6e5c]"}`}>Profile</span>
          </div>
        </div>

        {(formError || error) && (
          <div className="mb-6 p-3 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
            {formError || error}
          </div>
        )}

        {/* STEP 1: Personal Information */}
        {step === 1 && (
          <form onSubmit={handleStep1Next} className="space-y-4">
            <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Create your account</h3>
            <p className="text-xs text-[#5a6e5c] mb-4">Enter your personal details to begin registration</p>

            <Input
              label="Full Name"
              placeholder="Sudhesh Rajan"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="sudhesh@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <PasswordInput
              label="Password"
              placeholder="••••••••"
              hint="Minimum 8 characters"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <PasswordInput
              label="Confirm Password"
              placeholder="••••••••"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" variant="primary" className="w-full mt-4" icon={<ArrowRight className="w-4 h-4" />}>
              Continue to Role Selection
            </Button>
          </form>
        )}

        {/* STEP 2: Role Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">Select your account type</h3>
              <p className="text-xs text-[#5a6e5c]">Choose how you will use the EasiTex platform</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                onClick={() => setRole("COMPANY")}
                className={`p-5 rounded-[var(--r-lg)] border-2 cursor-pointer transition-all ${
                  role === "COMPANY"
                    ? "border-[var(--gold)] bg-amber-50/40 shadow-sm"
                    : "border-[var(--border-dk)] hover:border-[var(--sage)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-lg bg-[var(--gold)] text-[var(--ink)]">
                    <Building2 className="w-6 h-6" />
                  </div>
                  {role === "COMPANY" && <Check className="w-5 h-5 text-[var(--gold)]" />}
                </div>
                <h4 className="font-serif-display text-lg text-[var(--ink)]">Company User</h4>
                <p className="text-xs text-[#5a6e5c] mt-1 leading-relaxed">
                  For manufacturers, apparel brands, & exporters managing ESG, LCA, & DPP compliance.
                </p>
              </div>

              <div
                onClick={() => setRole("NORMAL")}
                className={`p-5 rounded-[var(--r-lg)] border-2 cursor-pointer transition-all ${
                  role === "NORMAL"
                    ? "border-[var(--gold)] bg-amber-50/40 shadow-sm"
                    : "border-[var(--border-dk)] hover:border-[var(--sage)]"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-lg bg-[var(--sage)] text-white">
                    <User className="w-6 h-6" />
                  </div>
                  {role === "NORMAL" && <Check className="w-5 h-5 text-[var(--gold)]" />}
                </div>
                <h4 className="font-serif-display text-lg text-[var(--ink)]">Individual User</h4>
                <p className="text-xs text-[#5a6e5c] mt-1 leading-relaxed">
                  For auditors, researchers, & individual learners accessing Knowledge Hub & AI.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setStep(1)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="button" variant="primary" onClick={handleStep2Next} className="flex-1" icon={<ArrowRight className="w-4 h-4" />}>
                Continue to Profile
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Profile Completion */}
        {step === 3 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div>
              <h3 className="font-serif-display text-xl text-[var(--ink)] mb-1">
                {role === "COMPANY" ? "Complete Company Profile" : "Confirm Profile Details"}
              </h3>
              <p className="text-xs text-[#5a6e5c]">
                {role === "COMPANY"
                  ? "Provide basic enterprise metadata (Assessment comes later)"
                  : "Review your details and complete registration"}
              </p>
            </div>

            {role === "COMPANY" ? (
              <>
                <Input
                  label="Company Name"
                  placeholder="BioFab Europe Ltd"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />

                <Select
                  label="Primary Industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  options={[
                    { label: "Sustainable Textiles & Apparel", value: "Sustainable Textiles & Apparel" },
                    { label: "Spinning & Weaving Mill", value: "Spinning & Weaving Mill" },
                    { label: "Dyeing & Wet Processing Facility", value: "Dyeing & Wet Processing Facility" },
                    { label: "Garment Exporting House", value: "Garment Exporting House" },
                    { label: "Retail Fashion Brand", value: "Retail Fashion Brand" },
                  ]}
                />

                <Select
                  label="Country of Operation"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  options={[
                    { label: "Germany", value: "Germany" },
                    { label: "France", value: "France" },
                    { label: "India", value: "India" },
                    { label: "United Kingdom", value: "United Kingdom" },
                    { label: "United States", value: "United States" },
                    { label: "Portugal", value: "Portugal" },
                  ]}
                />
              </>
            ) : (
              <div className="p-4 bg-[var(--cream)] rounded-[var(--r)] space-y-2 text-xs text-[#5a6e5c]">
                <p>
                  <strong className="text-[var(--ink)]">Name:</strong> {fullName}
                </p>
                <p>
                  <strong className="text-[var(--ink)]">Email:</strong> {email}
                </p>
                <p>
                  <strong className="text-[var(--ink)]">Account Type:</strong> Individual User
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button type="button" variant="secondary" onClick={() => setStep(2)} icon={<ArrowLeft className="w-4 h-4" />}>
                Back
              </Button>
              <Button type="submit" variant="primary" className="flex-1" isLoading={isSubmitting}>
                Complete Registration & Launch
              </Button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-[var(--border-dk)] text-center text-xs text-[#5a6e5c]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[var(--ink)] hover:underline">
            Sign in here →
          </Link>
        </div>
      </div>
    </div>
  );
};
