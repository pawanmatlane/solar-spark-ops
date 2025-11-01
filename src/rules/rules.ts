import { Row, RuleEvent } from "@/types";

// Rule configurations
const CONFIG = {
  lowPF: { threshold: 0.85, minMinutes: 15 },
  vInstab: { windowMin: 15, stddev: 12 },
  idle: { minKw: 0.1, windowMin: 30, dayHours: [9, 17] as [number, number] },
};

/**
 * R1_LOW_PF: Detects contiguous windows where PF < threshold for >= minMinutes
 */
export function detectLowPF(rows: Row[]): RuleEvent[] {
  const events: RuleEvent[] = [];
  const { threshold, minMinutes } = CONFIG.lowPF;
  
  if (rows.length === 0) return events;

  let windowStart: Row | null = null;
  let windowRows: Row[] = [];

  for (const row of rows) {
    if (row.pf !== undefined && row.pf < threshold) {
      if (!windowStart) windowStart = row;
      windowRows.push(row);
    } else {
      if (windowStart && windowRows.length > 0) {
        const durationMin = (windowRows[windowRows.length - 1].ts.getTime() - windowStart.ts.getTime()) / 60000;
        if (durationMin >= minMinutes) {
          const avgPF = windowRows.reduce((sum, r) => sum + (r.pf || 0), 0) / windowRows.length;
          events.push({
            id: `R1_${windowStart.site}_${windowStart.ts.getTime()}`,
            rule: "R1_LOW_PF",
            t0: windowStart.ts.getTime(),
            t1: windowRows[windowRows.length - 1].ts.getTime(),
            site: windowStart.site,
            metrics: { avgPF: Number(avgPF.toFixed(3)), minutes: Number(durationMin.toFixed(1)) },
          });
        }
      }
      windowStart = null;
      windowRows = [];
    }
  }

  // Handle final window
  if (windowStart && windowRows.length > 0) {
    const durationMin = (windowRows[windowRows.length - 1].ts.getTime() - windowStart.ts.getTime()) / 60000;
    if (durationMin >= minMinutes) {
      const avgPF = windowRows.reduce((sum, r) => sum + (r.pf || 0), 0) / windowRows.length;
      events.push({
        id: `R1_${windowStart.site}_${windowStart.ts.getTime()}`,
        rule: "R1_LOW_PF",
        t0: windowStart.ts.getTime(),
        t1: windowRows[windowRows.length - 1].ts.getTime(),
        site: windowStart.site,
        metrics: { avgPF: Number(avgPF.toFixed(3)), minutes: Number(durationMin.toFixed(1)) },
      });
    }
  }

  return events;
}

/**
 * R2_V_INSTAB: Detects rolling windows where voltage stddev > threshold
 */
export function detectVoltageInstability(rows: Row[]): RuleEvent[] {
  const events: RuleEvent[] = [];
  const { windowMin, stddev: stddevThreshold } = CONFIG.vInstab;
  
  if (rows.length < 2) return events;

  for (let i = 0; i < rows.length; i++) {
    const windowStart = rows[i];
    const windowEnd = new Date(windowStart.ts.getTime() + windowMin * 60000);
    
    const windowRows = rows.slice(i).filter(r => 
      r.ts <= windowEnd && r.voltage !== undefined
    );

    if (windowRows.length < 2) continue;

    const voltages = windowRows.map(r => r.voltage!);
    const mean = voltages.reduce((sum, v) => sum + v, 0) / voltages.length;
    const variance = voltages.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / voltages.length;
    const stddev = Math.sqrt(variance);

    if (stddev > stddevThreshold) {
      events.push({
        id: `R2_${windowStart.site}_${windowStart.ts.getTime()}`,
        rule: "R2_V_INSTAB",
        t0: windowStart.ts.getTime(),
        t1: windowRows[windowRows.length - 1].ts.getTime(),
        site: windowStart.site,
        metrics: { stddev: Number(stddev.toFixed(2)), points: windowRows.length },
      });
      // Skip ahead to avoid overlapping events
      i += windowRows.length - 1;
    }
  }

  return events;
}

/**
 * R3_IDLE: Detects idle periods within dayHours where power <= minKw for >= windowMin
 */
export function detectIdle(rows: Row[]): RuleEvent[] {
  const events: RuleEvent[] = [];
  const { minKw, windowMin, dayHours } = CONFIG.idle;
  const [startHour, endHour] = dayHours;
  
  if (rows.length === 0) return events;

  let windowStart: Row | null = null;
  let windowRows: Row[] = [];

  for (const row of rows) {
    const hour = row.ts.getHours();
    const isInDayHours = hour >= startHour && hour < endHour;
    const isIdle = row.power !== undefined && row.power <= minKw;

    if (isInDayHours && isIdle) {
      if (!windowStart) windowStart = row;
      windowRows.push(row);
    } else {
      if (windowStart && windowRows.length > 0) {
        const durationMin = (windowRows[windowRows.length - 1].ts.getTime() - windowStart.ts.getTime()) / 60000;
        if (durationMin >= windowMin) {
          events.push({
            id: `R3_${windowStart.site}_${windowStart.ts.getTime()}`,
            rule: "R3_IDLE",
            t0: windowStart.ts.getTime(),
            t1: windowRows[windowRows.length - 1].ts.getTime(),
            site: windowStart.site,
            metrics: { minutes: Number(durationMin.toFixed(1)) },
          });
        }
      }
      windowStart = null;
      windowRows = [];
    }
  }

  // Handle final window
  if (windowStart && windowRows.length > 0) {
    const durationMin = (windowRows[windowRows.length - 1].ts.getTime() - windowStart.ts.getTime()) / 60000;
    if (durationMin >= windowMin) {
      events.push({
        id: `R3_${windowStart.site}_${windowStart.ts.getTime()}`,
        rule: "R3_IDLE",
        t0: windowStart.ts.getTime(),
        t1: windowRows[windowRows.length - 1].ts.getTime(),
        site: windowStart.site,
        metrics: { minutes: Number(durationMin.toFixed(1)) },
      });
    }
  }

  return events;
}

/**
 * Run all rules on the dataset grouped by site
 */
export function runAllRules(rows: Row[]): RuleEvent[] {
  const sites = new Set(rows.map(r => r.site));
  const allEvents: RuleEvent[] = [];

  sites.forEach(site => {
    const siteRows = rows.filter(r => r.site === site).sort((a, b) => a.ts.getTime() - b.ts.getTime());
    
    allEvents.push(...detectLowPF(siteRows));
    allEvents.push(...detectVoltageInstability(siteRows));
    allEvents.push(...detectIdle(siteRows));
  });

  return allEvents.sort((a, b) => a.t0 - b.t0);
}
