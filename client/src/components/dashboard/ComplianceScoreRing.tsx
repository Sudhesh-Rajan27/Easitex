import React from "react";

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
}

export const ComplianceScoreRing: React.FC<ScoreRingProps> = ({
  score,
  size = 110,
  strokeWidth = 10,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorClass = "text-[var(--gold)]";
  if (score >= 80) colorClass = "text-emerald-500";
  else if (score >= 60) colorClass = "text-[var(--gold)]";
  else if (score >= 40) colorClass = "text-amber-500";
  else colorClass = "text-red-500";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={`transition-all duration-1000 ease-out ${colorClass}`}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="font-serif-display text-2xl font-bold text-[var(--ink)] leading-none">
          {score}%
        </span>
        <span className="text-[0.62rem] text-[#5a6e5c] uppercase font-bold tracking-wider mt-0.5">
          Score
        </span>
      </div>
    </div>
  );
};
