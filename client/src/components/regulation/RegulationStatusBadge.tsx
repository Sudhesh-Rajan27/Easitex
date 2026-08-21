import React from "react";
import { CheckCircle2, AlertTriangle, Calendar, Archive } from "lucide-react";
import { Badge } from "../ui/Badge";

interface RegulationStatusBadgeProps {
  status: string;
  className?: string;
}

export const RegulationStatusBadge: React.FC<RegulationStatusBadgeProps> = ({
  status,
  className = "",
}) => {
  const getBadgeConfig = (stat: string) => {
    const s = (stat || "").toUpperCase();
    if (s === "IN FORCE" || s === "ACTIVE") {
      return {
        variant: "success" as const,
        label: "In Force",
        icon: <CheckCircle2 className="w-3 h-3 mr-1 flex-shrink-0" />,
      };
    }
    if (s === "UPCOMING") {
      return {
        variant: "info" as const,
        label: "Upcoming",
        icon: <Calendar className="w-3 h-3 mr-1 flex-shrink-0" />,
      };
    }
    if (s === "PROPOSED") {
      return {
        variant: "warning" as const,
        label: "Proposed",
        icon: <AlertTriangle className="w-3 h-3 mr-1 flex-shrink-0" />,
      };
    }
    if (s === "GUIDANCE") {
      return {
        variant: "info" as const,
        label: "Official Guidance",
        icon: <Calendar className="w-3 h-3 mr-1 flex-shrink-0" />,
      };
    }
    return {
      variant: "neutral" as const,
      label: stat || "Enacted",
      icon: <Archive className="w-3 h-3 mr-1 flex-shrink-0" />,
    };
  };

  const config = getBadgeConfig(status);

  return (
    <Badge variant={config.variant} className={`flex items-center w-fit font-bold ${className}`}>
      {config.icon}
      <span>{config.label}</span>
    </Badge>
  );
};
