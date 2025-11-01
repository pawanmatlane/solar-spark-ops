import { z } from "zod";

// Row schema with coercion for dates and numbers
export const RowSchema = z.object({
  ts: z.coerce.date(),
  site: z.string().trim().min(1),
  pf: z.coerce.number().min(0).max(1).optional(),
  voltage: z.coerce.number().optional(),
  power: z.coerce.number().optional(),
});

export type Row = z.infer<typeof RowSchema>;

// Event types from rules engine
export type RuleType = "R1_LOW_PF" | "R2_V_INSTAB" | "R3_IDLE";

export interface RuleEvent {
  id: string;
  rule: RuleType;
  t0: number; // epoch ms
  t1: number; // epoch ms
  site: string;
  metrics: Record<string, number>;
}

export interface LogItem {
  timestamp: Date;
  level: "info" | "warn" | "error";
  message: string;
  data?: any;
}
