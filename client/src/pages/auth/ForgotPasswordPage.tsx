import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Leaf, ArrowLeft, MailCheck } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { authService } from "../../services/authService";

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!email) return setErrorMsg("Please enter your email address.");

    setIsLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSuccessMsg(res.message || "Reset link sent!");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--cream)]">
      <div className="w-full max-w-md bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-8 shadow-xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-9 h-9 rounded-xl bg-[var(--gold)] flex items-center justify-center text-[var(--ink)] font-bold">
            <Leaf className="w-5 h-5 fill-current" />
          </div>
          <span className="font-serif-display text-2xl text-[var(--ink)]">EasiTex</span>
        </div>

        <h2 className="font-serif-display text-2xl text-[var(--ink)] mb-1 text-center">Forgot Password</h2>
        <p className="text-xs text-[#5a6e5c] text-center mb-6">
          Enter your registered email address and we'll send you password reset instructions.
        </p>

        {successMsg ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-[var(--r)] text-center space-y-3">
            <MailCheck className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-xs text-emerald-800 font-medium">{successMsg}</p>
            <Link to="/reset-password">
              <Button variant="primary" className="w-full mt-2 text-xs">
                Enter OTP & Reset Password →
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 text-xs text-red-600 rounded-[var(--r)] border-l-4 border-red-500">
                {errorMsg}
              </div>
            )}
            <Input
              label="Email Address"
              type="email"
              placeholder="name@company.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
              Send Password Reset OTP
            </Button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[#5a6e5c] hover:text-[var(--ink)]">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};
