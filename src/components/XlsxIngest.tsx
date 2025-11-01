import { useRef } from "react";
import * as XLSX from "xlsx";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { RowSchema, Row } from "@/types";
import { useDataStore } from "@/state/data";
import { useLogsStore } from "@/state/logs";
import { toast } from "sonner";

export function XlsxIngest() {
  const inputRef = useRef<HTMLInputElement>(null);
  const setRows = useDataStore((s) => s.setRows);
  const pushLog = useLogsStore((s) => s.push);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("File input changed", e.target.files);
    const files = Array.from(e.target.files || []);
    
    if (files.length === 0) {
      console.log("No files selected");
      return;
    }

    console.log(`Processing ${files.length} files:`, files.map(f => f.name));
    toast.info(`Processing ${files.length} file(s)...`);

    const allRows: Row[] = [];
    let totalParsed = 0;
    let totalRejected = 0;

    for (const file of files) {
      console.log(`Parsing file: ${file.name}`);
      try {
        const arrayBuffer = await file.arrayBuffer();
        console.log(`Read ${arrayBuffer.byteLength} bytes from ${file.name}`);
        
        const workbook = XLSX.read(arrayBuffer);
        console.log(`Workbook sheets:`, workbook.SheetNames);
        
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        
        // Read with header row option to handle multi-row headers
        const json = XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as any[][];
        console.log(`Extracted ${json.length} rows from ${file.name}`);

        if (json.length < 4) {
          pushLog("warn", `Insufficient rows in ${file.name}`);
          toast.warning(`File ${file.name} has too few rows`);
          continue;
        }

        // Extract Entity Id (site) from row 2
        const entityIdRow = json[1];
        const siteId = entityIdRow[1] || "unknown";
        console.log("Site ID:", siteId);

        // Extract field names from row 3
        const fieldRow = json[2];
        console.log("Field row sample:", fieldRow.slice(0, 5));

        // Find column indices for required fields
        const timestampIdx = 0;
        const pfIdx = fieldRow.indexOf("PF_avg");
        const voltageIdx = fieldRow.indexOf("PhV_avg");
        const powerIdx = fieldRow.indexOf("W_avg");

        console.log("Column indices:", { timestampIdx, pfIdx, voltageIdx, powerIdx });

        if (pfIdx === -1 || voltageIdx === -1 || powerIdx === -1) {
          pushLog("error", `Missing required columns in ${file.name}`);
          toast.error(`File ${file.name} is missing required columns (PF_avg, PhV_avg, W_avg)`);
          continue;
        }

        // Parse data rows (starting from row 4)
        for (let i = 3; i < json.length; i++) {
          const dataRow = json[i];
          
          // Skip empty rows or rows where timestamp is empty
          if (!dataRow[timestampIdx]) continue;

          try {
            const rowData = {
              ts: new Date(dataRow[timestampIdx]),
              site: String(siteId),
              pf: dataRow[pfIdx] !== null && dataRow[pfIdx] !== undefined ? Number(dataRow[pfIdx]) : undefined,
              voltage: dataRow[voltageIdx] !== null && dataRow[voltageIdx] !== undefined ? Number(dataRow[voltageIdx]) : undefined,
              power: dataRow[powerIdx] !== null && dataRow[powerIdx] !== undefined ? Number(dataRow[powerIdx]) : undefined,
            };

            const result = RowSchema.safeParse(rowData);
            if (result.success) {
              allRows.push(result.data);
              totalParsed++;
            } else {
              totalRejected++;
              if (totalRejected <= 5) {
                console.warn(`Rejected row ${i}:`, rowData, result.error.issues);
              }
            }
          } catch (error) {
            totalRejected++;
            if (totalRejected <= 5) {
              console.warn(`Error parsing row ${i}:`, error);
            }
          }
        }

        console.log(`File ${file.name}: parsed ${totalParsed} rows so far`);
      } catch (error) {
        console.error(`Failed to parse ${file.name}:`, error);
        pushLog("error", `Failed to parse ${file.name}`, error);
        toast.error(`Failed to parse ${file.name}: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }

    console.log(`Total parsed: ${totalParsed}, Total rejected: ${totalRejected}`);

    if (totalParsed === 0) {
      toast.error("No valid data rows found in uploaded files. Check the Logs page for details.");
      pushLog("error", "No valid data rows found", { totalRejected });
      return;
    }

    // Sort by timestamp
    allRows.sort((a, b) => a.ts.getTime() - b.ts.getTime());
    console.log(`Sorted ${allRows.length} rows, date range:`, {
      first: allRows[0]?.ts,
      last: allRows[allRows.length - 1]?.ts
    });
    
    setRows(allRows);

    pushLog("info", `Ingested ${totalParsed} rows from ${files.length} files. Rejected: ${totalRejected}`);
    toast.success(`✅ Loaded ${totalParsed} rows from ${files.length} files`);

    // Reset input
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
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
        <Button asChild className="cursor-pointer">
          <span>
            <Upload className="mr-2 h-4 w-4" />
            Upload XLSX Files
          </span>
        </Button>
      </label>
    </div>
  );
}
