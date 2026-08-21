import type { UserRole } from "../../types/auth";

interface AvatarProps {
  name: string;
  image?: string | null;
  role?: UserRole;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  image,
  role,
  size = "md",
  className = "",
}) => {
  const getInitials = (n: string) => {
    if (!n) return "U";
    const parts = n.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return n.slice(0, 2).toUpperCase();
  };

  const sizeStyles = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-lg",
  };

  const roleColors: Record<UserRole, string> = {
    NORMAL: "bg-[var(--sage)] text-white",
    COMPANY: "bg-[var(--gold)] text-[var(--ink)]",
    ADMIN: "bg-[var(--ink)] text-[var(--gold)]",
  };

  return (
    <div className={`relative inline-flex items-center justify-center rounded-full font-bold shadow-xs overflow-hidden shrink-0 ${sizeStyles[size]} ${role ? roleColors[role] : "bg-[var(--sage)] text-white"} ${className}`}>
      {image ? (
        <img src={image} alt={name} className="w-full h-full object-cover" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
};
