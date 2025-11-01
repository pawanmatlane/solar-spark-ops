#!/usr/bin/env tsx
/**
 * Self-check script: Loads XLSX files, verifies SHA-256, computes 3 metrics
 * Usage: pnpm self-check
 */
import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import XLSX from "xlsx";

const DATA_DIR = path.join(process.cwd(), "selfcheck", "data");

// Expected SHA-256 hashes for deterministic verification
const EXPECTED_HASHES: Record<string, string> = {
  // Add your test files and hashes here
  // "test1.xlsx": "abc123...",
};

interface Row {
  ts: Date;
  site: string;
  pf?: number;
  voltage?: number;
  power?: number;
}

function computeFileHash(filePath: string): string {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function loadXlsx(filePath: string): Row[] {
  const workbook = XLSX.readFile(filePath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet);

  return json.map((row: any) => ({
    ts: new Date(row.ts || row.timestamp),
    site: String(row.site),
    pf: row.pf !== undefined ? Number(row.pf) : undefined,
    voltage: row.voltage !== undefined ? Number(row.voltage) : undefined,
    power: row.power !== undefined ? Number(row.power) : undefined,
  }));
}

function main() {
  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, ".keep"), "");
    console.error("No data files found in selfcheck/data/");
    process.exit(1);
  }

  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".xlsx"));
  
  if (files.length === 0) {
    console.error("No XLSX files found in selfcheck/data/");
    process.exit(1);
  }

  const allRows: Row[] = [];

  // Verify hashes and load data
  for (const file of files) {
    const filePath = path.join(DATA_DIR, file);
    const hash = computeFileHash(filePath);
    
    if (EXPECTED_HASHES[file] && EXPECTED_HASHES[file] !== hash) {
      console.error(`Hash mismatch for ${file}`);
      process.exit(1);
    }

    const rows = loadXlsx(filePath);
    allRows.push(...rows);
  }

  allRows.sort((a, b) => a.ts.getTime() - b.ts.getTime());

  // Compute metrics
  // 1. Worst site by average PF
  const siteMap = new Map<string, number[]>();
  allRows.forEach((row) => {
    if (row.pf !== undefined) {
      if (!siteMap.has(row.site)) siteMap.set(row.site, []);
      siteMap.get(row.site)!.push(row.pf);
    }
  });

  let worstSite = "";
  let worstAvgPF = 1.0;
  siteMap.forEach((pfs, site) => {
    const avg = pfs.reduce((sum, pf) => sum + pf, 0) / pfs.length;
    if (avg < worstAvgPF) {
      worstAvgPF = avg;
      worstSite = site;
    }
  });

  // 2. Count voltage big jumps (> 20V between consecutive points)
  let bigJumps = 0;
  for (let i = 1; i < allRows.length; i++) {
    if (allRows[i].voltage !== undefined && allRows[i - 1].voltage !== undefined) {
      if (Math.abs(allRows[i].voltage! - allRows[i - 1].voltage!) > 20) {
        bigJumps++;
      }
    }
  }

  // 3. Longest idle span (power <= 0.1)
  let longestIdleMin = 0;
  let currentIdleStart: Date | null = null;

  for (const row of allRows) {
    if (row.power !== undefined && row.power <= 0.1) {
      if (!currentIdleStart) currentIdleStart = row.ts;
    } else {
      if (currentIdleStart) {
        const durationMin = (row.ts.getTime() - currentIdleStart.getTime()) / 60000;
        longestIdleMin = Math.max(longestIdleMin, durationMin);
        currentIdleStart = null;
      }
    }
  }

  // Output exactly 3 lines
  console.log(`worst_site=${worstSite} avg_pf=${worstAvgPF.toFixed(3)}`);
  console.log(`voltage_big_jumps=${bigJumps}`);
  console.log(`longest_idle_min=${Math.round(longestIdleMin)}`);

  process.exit(0);
}

main();
