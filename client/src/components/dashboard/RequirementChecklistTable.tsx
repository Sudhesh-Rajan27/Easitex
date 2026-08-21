import React, { useState } from "react";
import { Filter, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Badge, Chip } from "../ui/Badge";
import { Pagination } from "../ui/CommonUI";
import type { RequirementChecklistItem } from "../../services/dashboardService";

interface TableProps {
  items: RequirementChecklistItem[];
}

export const RequirementChecklistTable: React.FC<TableProps> = ({ items }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRegulation, setSelectedRegulation] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Filter items
  const filtered = items.filter((item) => {
    const matchesSearch =
      item.requirement.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.remarks.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesReg = selectedRegulation === "ALL" || item.regulationCode === selectedRegulation;
    const matchesStatus = selectedStatus === "ALL" || item.status === selectedStatus;
    return matchesSearch && matchesReg && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const regOptions = [
    { label: "All Regulations", value: "ALL" },
    ...Array.from(new Set(items.map((i) => i.regulationCode))).map((code) => ({
      label: code,
      value: code,
    })),
  ];

  return (
    <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-serif-display text-lg text-[var(--ink)]">Requirement Checklist</h3>
          <p className="text-xs text-[#5a6e5c]">Evaluated compliance rules across active market regulations</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-48">
            <Input
              placeholder="Search requirements..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="w-full sm:w-44">
            <Select
              value={selectedRegulation}
              onChange={(e) => {
                setSelectedRegulation(e.target.value);
                setCurrentPage(1);
              }}
              options={regOptions}
            />
          </div>
        </div>
      </div>

      {/* Status Filter Chips */}
      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs font-bold text-[#5a6e5c] uppercase tracking-wider flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5 text-[var(--gold)]" /> Status:
        </span>
        {["ALL", "COMPLIANT", "PARTIAL", "NOT_COMPLIANT"].map((st) => (
          <Chip
            key={st}
            label={st.replace("_", " ")}
            active={selectedStatus === st}
            onClick={() => {
              setSelectedStatus(st);
              setCurrentPage(1);
            }}
          />
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[var(--border-dk)] rounded-[var(--r)]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--cream)] border-b border-[var(--border-dk)] text-[var(--ink)] font-semibold uppercase tracking-wider text-[0.68rem]">
            <tr>
              <th className="py-3 px-4">Requirement</th>
              <th className="py-3 px-4">Regulation</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Remarks / Evidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-dk)]">
            {paginated.length > 0 ? (
              paginated.map((row, idx) => (
                <tr key={idx} className="hover:bg-amber-50/40 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-[var(--ink)]">
                    <div className="flex items-center gap-2">
                      {row.status === "COMPLIANT" && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {row.status === "PARTIAL" && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                      {row.status === "NOT_COMPLIANT" && <XCircle className="w-4 h-4 text-red-500 shrink-0" />}
                      <span>{row.requirement}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-0.5 bg-gray-100 font-bold text-gray-700 rounded text-[0.68rem]">
                      {row.regulationCode}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge
                      variant={
                        row.status === "COMPLIANT"
                          ? "success"
                          : row.status === "PARTIAL"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {row.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-[#5a6e5c] max-w-xs truncate">{row.remarks || "N/A"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-8 text-center text-[#5a6e5c]">
                  No matching requirements found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
};
