import { describe, it, expect } from "vitest";
import { detectLowPF, detectVoltageInstability, detectIdle } from "@/rules/rules";
import { Row } from "@/types";

describe("Rules Engine", () => {
  describe("detectLowPF", () => {
    it("should detect low PF event when threshold exceeded for >= 15 min", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T10:00:00"), site: "Site1", pf: 0.80, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:05:00"), site: "Site1", pf: 0.82, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:10:00"), site: "Site1", pf: 0.81, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:15:00"), site: "Site1", pf: 0.83, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:20:00"), site: "Site1", pf: 0.90, voltage: 230, power: 100 },
      ];

      const events = detectLowPF(rows);
      expect(events.length).toBe(1);
      expect(events[0].rule).toBe("R1_LOW_PF");
      expect(events[0].metrics.avgPF).toBeCloseTo(0.815, 2);
      expect(events[0].metrics.minutes).toBeGreaterThanOrEqual(15);
    });

    it("should not detect event if duration < 15 min", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T10:00:00"), site: "Site1", pf: 0.80, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:05:00"), site: "Site1", pf: 0.82, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:10:00"), site: "Site1", pf: 0.90, voltage: 230, power: 100 },
      ];

      const events = detectLowPF(rows);
      expect(events.length).toBe(0);
    });
  });

  describe("detectVoltageInstability", () => {
    it("should detect voltage instability when stddev > threshold", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T10:00:00"), site: "Site1", pf: 0.95, voltage: 220, power: 100 },
        { ts: new Date("2025-01-01T10:05:00"), site: "Site1", pf: 0.95, voltage: 240, power: 100 },
        { ts: new Date("2025-01-01T10:10:00"), site: "Site1", pf: 0.95, voltage: 210, power: 100 },
        { ts: new Date("2025-01-01T10:15:00"), site: "Site1", pf: 0.95, voltage: 245, power: 100 },
      ];

      const events = detectVoltageInstability(rows);
      expect(events.length).toBeGreaterThan(0);
      expect(events[0].rule).toBe("R2_V_INSTAB");
      expect(events[0].metrics.stddev).toBeGreaterThan(12);
    });

    it("should not detect event if stddev <= threshold", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T10:00:00"), site: "Site1", pf: 0.95, voltage: 230, power: 100 },
        { ts: new Date("2025-01-01T10:05:00"), site: "Site1", pf: 0.95, voltage: 231, power: 100 },
        { ts: new Date("2025-01-01T10:10:00"), site: "Site1", pf: 0.95, voltage: 229, power: 100 },
      ];

      const events = detectVoltageInstability(rows);
      expect(events.length).toBe(0);
    });
  });

  describe("detectIdle", () => {
    it("should detect idle period within dayHours >= 30 min", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T10:00:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.05 },
        { ts: new Date("2025-01-01T10:15:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.02 },
        { ts: new Date("2025-01-01T10:30:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.01 },
        { ts: new Date("2025-01-01T10:45:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.08 },
      ];

      const events = detectIdle(rows);
      expect(events.length).toBe(1);
      expect(events[0].rule).toBe("R3_IDLE");
      expect(events[0].metrics.minutes).toBeGreaterThanOrEqual(30);
    });

    it("should not detect idle outside dayHours", () => {
      const rows: Row[] = [
        { ts: new Date("2025-01-01T20:00:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.05 },
        { ts: new Date("2025-01-01T20:30:00"), site: "Site1", pf: 0.95, voltage: 230, power: 0.02 },
      ];

      const events = detectIdle(rows);
      expect(events.length).toBe(0);
    });
  });
});
