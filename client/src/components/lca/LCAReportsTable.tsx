import React, { useState } from "react";
import { Eye, Trash2, FileText } from "lucide-react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import type { LCAReportData } from "../../services/lcaService";

interface TableProps {
  reports: LCAReportData[];
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

export const LCAReportsTable: React.FC<TableProps> = ({ reports, onView, onDelete }) => {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [ratingFilter, setRatingFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");

  const filtered = reports.filter((r) => {
    const matchesSearch =
      r.productName.toLowerCase().includes(search.toLowerCase()) ||
      (r.sku && r.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "ALL" || r.productCategory === categoryFilter;
    const matchesRating = ratingFilter === "ALL" || r.impactScore === ratingFilter;
    return matchesSearch && matchesCategory && matchesRating;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "HIGHEST_CARBON") return b.carbonFootprint - a.carbonFootprint;
    if (sortBy === "LOWEST_CARBON") return a.carbonFootprint - b.carbonFootprint;
    if (sortBy === "OLDEST")
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-[var(--r-lg)] border border-[var(--border-dk)] shadow-xs">
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search product or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="w-40">
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { label: "All Categories", value: "ALL" },
                { label: "T-Shirts & Tops", value: "T-Shirts & Tops" },
                { label: "Outerwear", value: "Outerwear" },
                { label: "Denim & Pants", value: "Denim & Pants" },
                { label: "Home Textiles", value: "Home Textiles" },
              ]}
            />
          </div>
          <div className="w-36">
            <Select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              options={[
                { label: "All Ratings", value: "ALL" },
                { label: "Low Impact", value: "LOW" },
                { label: "Medium Impact", value: "MEDIUM" },
                { label: "High Impact", value: "HIGH" },
              ]}
            />
          </div>
          <div className="w-36">
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={[
                { label: "Newest First", value: "NEWEST" },
                { label: "Oldest First", value: "OLDEST" },
                { label: "Highest Carbon", value: "HIGHEST_CARBON" },
                { label: "Lowest Carbon", value: "LOWEST_CARBON" },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-xs">
        {sorted.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FileText className="w-12 h-12 text-gray-300 mx-auto" />
            <h4 className="font-serif-display text-lg text-[var(--ink)]">No LCA Reports Found</h4>
            <p className="text-xs text-[#5a6e5c]">
              Create your first product assessment to measure ISO 14040/14044 carbon and water footprint.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[var(--cream)] border-b border-[var(--border-dk)] text-[0.68rem] uppercase font-bold text-[var(--ink)]">
                  <th className="p-3.5">Product Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Carbon Footprint</th>
                  <th className="p-3.5">Water Footprint</th>
                  <th className="p-3.5">Impact Rating</th>
                  <th className="p-3.5">Created Date</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-dk)]">
                {sorted.map((r) => {
                  let badgeVariant: "success" | "warning" | "danger" = "success";
                  if (r.impactScore === "HIGH") badgeVariant = "danger";
                  else if (r.impactScore === "MEDIUM") badgeVariant = "warning";

                  return (
                    <tr key={r._id} className="hover:bg-amber-50/40 transition-colors">
                      <td className="p-3.5 font-semibold text-[var(--ink)]">
                        <div>{r.productName}</div>
                        {r.sku && (
                          <span className="text-[0.65rem] text-[#5a6e5c] block font-mono">
                            {r.sku}
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-[#5a6e5c]">{r.productCategory}</td>
                      <td className="p-3.5 font-bold text-[var(--ink)]">
                        {r.carbonFootprint} kg CO₂e
                      </td>
                      <td className="p-3.5 text-[#5a6e5c]">{r.waterFootprint} L</td>
                      <td className="p-3.5">
                        <Badge variant={badgeVariant}>{r.impactScore} IMPACT</Badge>
                      </td>
                      <td className="p-3.5 text-[#5a6e5c]">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "Recent"}
                      </td>
                      <td className="p-3.5 text-right space-x-1">
                        <Button
                          variant="ghost"
                          className="px-2 py-1 text-xs"
                          onClick={() => r._id && onView(r._id)}
                          icon={<Eye className="w-3.5 h-3.5" />}
                        >
                          View
                        </Button>
                        <Button
                          variant="ghost"
                          className="px-2 py-1 text-xs text-red-600 hover:text-red-800"
                          onClick={() => r._id && onDelete(r._id)}
                          icon={<Trash2 className="w-3.5 h-3.5" />}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
