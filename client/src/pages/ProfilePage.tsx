import React, { useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader } from "../components/ui/CommonUI";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { Badge } from "../components/ui/Badge";
import { useAuthStore } from "../context/useAuthStore";
import { Save, Upload } from "lucide-react";

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, uploadLogo, isLoading } = useAuthStore();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [companyName, setCompanyName] = useState(user?.companyName || "");
  const [industry, setIndustry] = useState(user?.industry || "Sustainable Textiles & Apparel");
  const [country, setCountry] = useState(user?.country || "Germany");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    try {
      await updateProfile({
        fullName,
        companyName,
        industry,
        country,
      });
      setSuccessMsg("Profile updated successfully!");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update profile.");
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        await uploadLogo(e.target.files[0]);
        setSuccessMsg("Logo uploaded successfully!");
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to upload logo.");
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <SectionHeader
        kicker="Account Settings"
        title="User & Company Profile"
        description="Manage your enterprise details, logo, and platform credentials."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <Card className="flex flex-col items-center text-center p-8">
          <Avatar name={user?.fullName || "User"} image={user?.profileImage} role={user?.role} size="lg" className="w-24 h-24 text-2xl mb-4" />
          <h3 className="font-serif-display text-xl text-[var(--ink)]">{user?.fullName}</h3>
          <p className="text-xs text-[#5a6e5c] mb-3">{user?.email}</p>
          <Badge variant="neutral" className="uppercase font-bold tracking-wider">
            {user?.role} Role
          </Badge>

          <label className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-[var(--cream)] border border-[var(--border-dk)] hover:bg-white text-xs font-semibold text-[var(--ink)] rounded-[var(--r)] cursor-pointer transition-all">
            <Upload className="w-4 h-4 text-[var(--sage)]" />
            Upload Company Logo
            <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
          </label>

          {/* Contributor Access Banner */}
          <div className="mt-6 pt-6 border-t border-[var(--border-dk)] w-full text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--ink)]">Contributor Access</span>
              <Badge variant={user?.canContribute ? "success" : "neutral"}>
                {user?.canContribute ? "✓ Verified" : "Not Verified"}
              </Badge>
            </div>
            <p className="text-[11px] text-[#5a6e5c] leading-relaxed">
              Share sustainability knowledge, professional insights, and verified resources with the EasiTex community.
            </p>
            <div className="pt-1">
              {user?.canContribute ? (
                <Link to="/contributor/dashboard" className="block w-full">
                  <Button variant="secondary" size="sm" className="w-full text-xs">
                    Manage My Contributions
                  </Button>
                </Link>
              ) : (
                <Link to="/contributor/request" className="block w-full">
                  <Button variant="primary" size="sm" className="w-full text-xs bg-[var(--gold)] text-[var(--ink)] hover:bg-[var(--gold-lt)]">
                    Become a Contributor
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Card>

        {/* Profile Form */}
        <Card className="lg:col-span-2" title="Edit Profile Details">
          {successMsg && (
            <div className="mb-4 p-3 bg-emerald-50 border-l-4 border-emerald-500 text-xs text-emerald-800 rounded-r-md">
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-xs text-red-700 rounded-r-md">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-5">
            <Input
              label="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              value={user?.email || ""}
              disabled
              hint="Email address cannot be changed."
            />

            {user?.role === "COMPANY" && (
              <>
                <Input
                  label="Company Name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="BioFab Europe Ltd"
                />

                <Select
                  label="Industry Sector"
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
            )}

            <Button type="submit" variant="primary" isLoading={isLoading} icon={<Save className="w-4 h-4" />}>
              Save Profile Changes
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};
