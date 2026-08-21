import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Leaf, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Input } from "../../components/ui/Input";
import { PasswordInput } from "../../components/ui/PasswordInput";
import { Button } from "../../components/ui/Button";
import { authService } from "../../services/authService";

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!email || !otp || !newPassword) return setErrorMsg("All fields are required.");
    if (newPassword !== confirmPassword) return setErrorMsg("Passwords do not match.");

    setIsLoading(true);
    try {
      await authService.resetPassword({ email, otp, newPassword });
      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to reset password.");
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

        <h2 className="font-serif-display text-2xl text-[var(--ink)] mb-1 text-center">Reset Password</h2>
        <p className="text-xs text-[#5a6e5c] text-center mb-6">
          Enter the 6-digit OTP code sent to your email and your new password.
        </p>

        {isSuccess ? (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-[var(--r)] text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="font-serif-display text-lg text-emerald-900">Password Reset Complete!</h3>
            <p className="text-xs text-emerald-700">You can now sign in with your new password.</p>
            <Button variant="primary" className="w-full" onClick={() => navigate("/login")}>
              Go to Login →
            </Button>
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

            <Input
              label="6-Digit OTP Code"
              placeholder="123456"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <PasswordInput
              label="New Password"
              placeholder="••••••••"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <PasswordInput
              label="Confirm New Password"
              placeholder="••••••••"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
              Update Password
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
