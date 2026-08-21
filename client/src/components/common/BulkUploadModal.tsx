import React, { useState } from "react";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, X, Download } from "lucide-react";

export interface BulkUploadRecord {
  category: string;
  productName: string;
  hsnCode: string;
  postIndustrialT2T: number;
  postConsumerT2T: number;
  destinationCountry: string;
  weightKg?: number;
}

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (records: BulkUploadRecord[]) => void;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({
  isOpen,
  onClose,
  onImport,
}) => {
  const [parsedData, setParsedData] = useState<BulkUploadRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

        if (lines.length <= 1) {
          setError("CSV file is empty or missing data rows.");
          return;
        }

        const records: BulkUploadRecord[] = [];
        // Skip header line
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(",").map((c) => c.trim().replace(/^"/, "").replace(/"$/, ""));
          if (cols.length >= 5) {
            records.push({
              category: cols[0] || "General Textile",
              productName: cols[1] || `Uploaded Item #${i}`,
              hsnCode: cols[2] || "6109.10",
              postIndustrialT2T: parseFloat(cols[3]) || 20,
              postConsumerT2T: parseFloat(cols[4]) || 40,
              destinationCountry: cols[5] || "EU",
              weightKg: cols[6] ? parseFloat(cols[6]) : 0.25,
            });
          }
        }

        if (records.length === 0) {
          setError("No valid parameter records could be extracted from the file.");
        } else {
          setParsedData(records);
        }
      } catch (err) {
        console.error(err);
        setError("Failed to parse CSV file. Please check format.");
      }
    };

    reader.readAsText(file);
  };

  const handleDownloadSample = () => {
    const sampleCsv = `Category,ProductName,HSNCode,PostIndustrialT2T_Pct,PostConsumerT2T_Pct,DestinationCountry,WeightKg
T-Shirts & Tops,Organic Cotton Polo,6109.10,25,50,France,0.28
Denim & Pants,Recycled Denim Jeans,6203.42,30,45,Germany,0.65
Outerwear,Circular Fleece Jacket,6101.30,40,60,USA,0.50
Home Textiles,Eco Linen Bedding Set,6302.21,15,35,UK,1.20`;

    const blob = new Blob([sampleCsv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "Easitex_Bulk_Parameters_Template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmImport = () => {
    if (parsedData.length > 0) {
      onImport(parsedData);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <Card className="max-w-2xl w-full p-6 bg-white border border-[var(--border-dk)] shadow-2xl space-y-5 rounded-[var(--r-lg)] animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-[var(--border-dk)] pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-50 text-[var(--gold)] rounded-[var(--r)]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-display text-lg text-[var(--ink)] font-bold">
                Bulk Parameter Upload (CSV / Excel)
              </h3>
              <p className="text-xs text-[#5a6e5c]">
                Import product parameters by Category, HSN Code, T2T Recycling %, and Destination Country.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#5a6e5c] hover:text-[var(--ink)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Drop Area */}
        <div className="p-6 border-2 border-dashed border-[var(--border-dk)] hover:border-[var(--gold)] rounded-[var(--r-lg)] bg-[var(--cream)]/50 text-center space-y-3 transition-colors">
          <Upload className="w-8 h-8 text-[var(--gold)] mx-auto" />
          <div>
            <label className="text-xs font-bold text-[var(--ink)] cursor-pointer hover:underline">
              Choose CSV File to Upload
              <input
                type="file"
                accept=".csv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <p className="text-[11px] text-[#5a6e5c] mt-1">
              Supports .csv files with headers: Category, ProductName, HSNCode, PostIndustrialT2T_Pct, PostConsumerT2T_Pct, DestinationCountry
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            onClick={handleDownloadSample}
            className="!py-1 !px-3 text-xs mx-auto"
            icon={<Download className="w-3.5 h-3.5" />}
          >
            Download CSV Template
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Parsed Records Preview Table */}
        {parsedData.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)]">
                Parsed Records ({parsedData.length} SKUs extracted from {fileName})
              </span>
              <Badge variant="success">Ready to Import</Badge>
            </div>

            <div className="max-h-48 overflow-y-auto border border-[var(--border-dk)] rounded text-xs">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[var(--cream)] sticky top-0 text-[10px] uppercase font-bold text-[var(--ink)] border-b border-[var(--border-dk)]">
                  <tr>
                    <th className="p-2">Category</th>
                    <th className="p-2">Product Name</th>
                    <th className="p-2">HSN Code</th>
                    <th className="p-2">Ind. T2T %</th>
                    <th className="p-2">Cons. T2T %</th>
                    <th className="p-2">Destination</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-dk)] text-[11px] text-[#4a5c4c]">
                  {parsedData.map((row, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/50">
                      <td className="p-2 font-medium">{row.category}</td>
                      <td className="p-2 font-bold text-[var(--ink)]">{row.productName}</td>
                      <td className="p-2 font-mono text-[var(--gold)]">{row.hsnCode}</td>
                      <td className="p-2">{row.postIndustrialT2T}%</td>
                      <td className="p-2">{row.postConsumerT2T}%</td>
                      <td className="p-2 font-semibold">{row.destinationCountry}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-dk)]">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={parsedData.length === 0}
            onClick={handleConfirmImport}
            icon={<CheckCircle2 className="w-4 h-4" />}
          >
            Import {parsedData.length} Records to Assessment
          </Button>
        </div>
      </Card>
    </div>
  );
};
