import { useRef, useState } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { RowSchema, Row } from "@/types";
import { useDataStore } from "@/state/data";
import { useLogsStore } from "@/state/logs";
import { toast } from "sonner";

export function XlsxIngest() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const setRows = useDataStore((s) => s.setRows);
  const pushLog = useLogsStore((s) => s.push);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setLoading(true);
    toast.info(`Processing ${files.length} file(s)...`);

    // Ensure loader stays visible for at least 1.5s
    const minLoadTime = new Promise((res) => setTimeout(res, 1500));

    const allRows: Row[] = [];
    let totalParsed = 0;
    let totalRejected = 0;

    try {
      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer);
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(firstSheet, {
          header: 1,
        }) as any[][];

        if (json.length < 4) {
          pushLog("warn", `Insufficient rows in ${file.name}`);
          toast.warning(`File ${file.name} has too few rows`);
          continue;
        }

        const siteId = json[1][1] || "unknown";
        const fieldRow = json[2];

        const timestampIdx = 0;
        const pfIdx = fieldRow.indexOf("PF_avg");
        const voltageIdx = fieldRow.indexOf("PhV_avg");
        const powerIdx = fieldRow.indexOf("W_avg");

        if (pfIdx === -1 || voltageIdx === -1 || powerIdx === -1) {
          pushLog("error", `Missing required columns in ${file.name}`);
          toast.error(`File ${file.name} missing required columns`);
          continue;
        }

        for (let i = 3; i < json.length; i++) {
          const dataRow = json[i];
          if (!dataRow[timestampIdx]) continue;

          try {
            const rowData = {
              ts: new Date(dataRow[timestampIdx]),
              site: String(siteId),
              pf: Number(dataRow[pfIdx]),
              voltage: Number(dataRow[voltageIdx]),
              power: Number(dataRow[powerIdx]),
            };

            const result = RowSchema.safeParse(rowData);
            if (result.success) {
              allRows.push(result.data);
              totalParsed++;
            } else totalRejected++;
          } catch {
            totalRejected++;
          }
        }
      }

      if (totalParsed === 0) {
        toast.error("No valid data rows found.");
        pushLog("error", "No valid data rows found", { totalRejected });
        return;
      }

      allRows.sort((a, b) => a.ts.getTime() - b.ts.getTime());
      setRows(allRows);

      pushLog(
        "info",
        `Ingested ${totalParsed} rows. Rejected: ${totalRejected}`
      );
      toast.success(`✅ Loaded ${totalParsed} rows`);
    } catch (error) {
      toast.error(`Failed to process files: ${error}`);
    } finally {
      await minLoadTime; // 👈 ensures loader stays visible briefly
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <>
      {/* Upload UI */}
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls"
          multiple
          onChange={handleFileChange}
          className="hidden"
          id="xlsx-upload"
        />
        <label htmlFor="xlsx-upload">
          <Button asChild className="cursor-pointer" disabled={loading}>
            <span className="flex items-center">
              <Upload className="mr-2 h-4 w-4" />
              Upload XLSX Files
            </span>
          </Button>
        </label>
      </div>

      {/* Centered Loader */}
      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="w-14 h-14 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
        </div>
      )}
    </>
  );
}
