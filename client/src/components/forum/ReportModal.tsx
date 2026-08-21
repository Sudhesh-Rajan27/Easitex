import React, { useState } from "react";
import { useForumStore } from "../../context/useForumStore";
import type { ReportReason } from "../../services/forumService";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { ShieldAlert } from "lucide-react";

export const ReportModal: React.FC = () => {
  const { reportModal, closeReportModal, submitReport, isSubmitting } = useForumStore();

  const [reason, setReason] = useState<ReportReason>("SPAM");
  const [description, setDescription] = useState("");

  if (!reportModal?.isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReport({
      targetType: reportModal.targetType,
      targetId: reportModal.targetId,
      reason,
      description: description.trim(),
    });
  };

  const reasonOptions: { label: string; value: ReportReason }[] = [
    { label: "Spam / Unsolicited advertising", value: "SPAM" },
    { label: "Misinformation / False compliance guidance", value: "MISINFORMATION" },
    { label: "Harassment or offensive language", value: "HARASSMENT" },
    { label: "Inappropriate or irrelevant content", value: "INAPPROPRIATE_CONTENT" },
    { label: "Other issue", value: "OTHER" },
  ];

  return (
    <Modal
      isOpen={reportModal.isOpen}
      onClose={closeReportModal}
      title={`Report ${reportModal.targetType === "POST" ? "Discussion Post" : "Comment"}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-[var(--r)] text-xs text-amber-900 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Reports are reviewed confidentially by EasiTex compliance moderators to maintain a safe, professional community.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
            Reason for Report *
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as ReportReason)}
            className="w-full px-3 py-2 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] rounded-[var(--r)] text-xs text-[var(--ink)] cursor-pointer font-sans-ui"
          >
            {reasonOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-[var(--ink)] font-sans-ui">
            Additional Details (Optional)
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide context for moderation review..."
            className="w-full p-3 bg-white border border-[var(--border-dk)] focus:border-[var(--gold)] rounded-[var(--r)] text-xs text-[var(--ink)] font-sans-ui leading-relaxed resize-none"
          />
        </div>

        <div className="pt-3 border-t border-[var(--border-dk)] flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={closeReportModal}
            disabled={isSubmitting}
            className="!py-2 !px-3 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={isSubmitting}
            className="!py-2 !px-3 text-xs"
          >
            Submit Report
          </Button>
        </div>
      </form>
    </Modal>
  );
};
