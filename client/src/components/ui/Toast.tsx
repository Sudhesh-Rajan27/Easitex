import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type = "info", onClose }) => {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#27ae60]" />,
    error: <AlertCircle className="w-5 h-5 text-[#e74c3c]" />,
    info: <Info className="w-5 h-5 text-[#3498db]" />,
  };

  const toastClasses = {
    success: "toast-success",
    error: "toast-error",
    info: "toast-info",
  };

  return (
    <div className={`c-toast justify-between ${toastClasses[type]}`}>
      <div className="flex items-center gap-3">
        {icons[type]}
        <span>{message}</span>
      </div>
      {onClose && (
        <button onClick={onClose} className="p-1 hover:opacity-75 focus:outline-none">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
