import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { Button } from "../../components/ui/Button";
import { useAuthStore } from "../../context/useAuthStore";

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, error, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    clearError();

    if (!email || !password) {
      setFormError("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err: any) {
      setFormError(err.message || "Failed to log in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (formError) {
      const timer = setTimeout(() => setFormError(""), 15000);
      return () => clearTimeout(timer);
    }
  }, [formError]);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[var(--cream)]">
      {/* Left Panel — Sustainability Theme Illustration */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-[var(--ink)] text-[var(--parchment)] relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[var(--ink-mid)] via-[var(--ink)] to-black opacity-80" />
        
        {/* Background Decorative Rings */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full border border-[rgba(201,168,76,0.15)] pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[500px] h-[500px] rounded-full border border-[rgba(122,158,126,0.15)] pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] font-bold shadow-lg">
            <Leaf className="w-6 h-6 fill-current" />
          </div>
          <div>
            <span className="font-serif-display text-2xl tracking-tight text-white block">EasiTex</span>
            <span className="text-[0.68rem] tracking-widest text-[var(--sage-lt)] uppercase font-semibold">
              Sustainability & Compliance Platform
            </span>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <span className="text-[0.7rem] font-bold tracking-widest uppercase text-[var(--gold)]">
            Accelerating Net-Zero Manufacturing
          </span>
          <h1 className="font-serif-display text-4xl leading-tight text-white">
            Transforming corporate compliance into competitive advantage.
          </h1>
          <p className="text-sm text-[var(--mute)] leading-relaxed">
            Automate ESPR Ecodesign, CSRD double materiality, Life Cycle Assessment (LCA), and Digital Product Passports with AI precision.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[var(--mute)] border-t border-[var(--border)] pt-6">
          <span>© 2026 EasiTex Technologies Ltd.</span>
          <span>ISO 14001 & GOTS Certified</span>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 shadow-xl">
          {/* Mobile Header */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] font-bold">
              <Leaf className="w-5 h-5 fill-current" />
            </div>
            <span className="font-serif-display text-xl text-[var(--ink)]">EasiTex</span>
          </div>

          <div className="mb-8 text-center sm:text-left">
            <h2 className="font-serif-display text-2xl text-[var(--ink)]">Welcome back</h2>
            <p className="text-sm text-[#5a6e5c] mt-1">Log in to access your sustainability compliance dashboard</p>
          </div>

          {(formError || error) && (
            <div className="mb-6 p-3 bg-red-50 border-l-4 border-[var(--danger)] text-xs text-[#c0392b] rounded-r-md">
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <PasswordInput
              label="Password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-[#5a6e5c] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[var(--border-dk)] text-[var(--gold)] focus:ring-[var(--gold)]"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-[var(--sage)] hover:underline font-medium">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" variant="primary" className="w-full" isLoading={isSubmitting}>
              Sign In to Platform
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-[var(--border-dk)] text-center text-xs text-[#5a6e5c]">
            Don't have an account?{" "}
            <Link to="/register" className="font-semibold text-[var(--ink)] hover:underline">
              Create an account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
