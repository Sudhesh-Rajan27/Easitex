import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, CheckCircle2, XCircle } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { authService } from "../../services/authService";

export const EmailVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState<"IDLE" | "SUCCESS" | "FAILED">("IDLE");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!email || !otp) return setErrorMsg("Please fill out all fields.");

    setIsLoading(true);
    try {
      await authService.verifyEmail({ email, otp });
      setStatus("SUCCESS");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Verification failed.");
      setStatus("FAILED");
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

        {status === "SUCCESS" ? (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-[var(--r)] text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-serif-display text-xl text-emerald-900">Email Verified Successfully!</h3>
            <p className="text-xs text-emerald-700 leading-relaxed">
              Your account email is verified. You can now log in and access all platform features.
            </p>
            <Button variant="primary" className="w-full" onClick={() => navigate("/login")}>
              Redirect to Login →
            </Button>
          </div>
        ) : status === "FAILED" ? (
          <div className="p-6 bg-red-50 border border-red-200 rounded-[var(--r)] text-center space-y-4">
            <XCircle className="w-12 h-12 text-red-600 mx-auto" />
            <h3 className="font-serif-display text-xl text-red-900">Verification Failed</h3>
            <p className="text-xs text-red-700 leading-relaxed">{errorMsg || "The verification link or OTP code was invalid."}</p>
            <Button variant="secondary" className="w-full" onClick={() => setStatus("IDLE")}>
              Try Again
            </Button>
          </div>
        ) : (
          <div>
            <h2 className="font-serif-display text-2xl text-[var(--ink)] mb-1 text-center">Verify Email</h2>
            <p className="text-xs text-[#5a6e5c] text-center mb-6">
              Enter your email and verification code to confirm your account.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 text-xs text-red-600 rounded-[var(--r)] border-l-4 border-red-500">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleVerify} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@company.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Verification Code (OTP)"
                placeholder="123456"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
                Verify Account
              </Button>
            </form>

            <div className="mt-6 text-center text-xs text-[#5a6e5c]">
              Need to sign in?{" "}
              <Link to="/login" className="font-semibold text-[var(--ink)] hover:underline">
                Back to Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
