# Product Requirements Document: Solar Ops Mini-Cockpit

## Goal
Build a fast, accessible in-browser solar operations dashboard that ingests XLSX files, detects rule-based events, visualizes data with linked charts, and provides intelligent triage with agentic fallback.

## Scope
- **In Scope:**
  - XLSX ingestion (3 files) with zod validation
  - Three charts: time-series with brush, PF histogram, cross-site daily energy
  - Rules engine: Low PF (R1), Voltage Instability (R2), Idle Period (R3)
  - Event chips with brush focus interaction
  - Triage panel with Model ON/OFF (template fallback when OFF)
  - Logs page with filtering
  - Self-check script for deterministic verification
  - Unit and E2E tests
  - Performance and accessibility budgets

- **Out of Scope:**
  - Real-time streaming data
  - User authentication/authorization
  - Backend persistence (all data in-memory)
  - Mobile app (web-only)

## Success Criteria
1. Lighthouse metrics: LCP < 2.5s, CLS < 0.1, TTI < 3.5s
2. All charts render correctly with uploaded data
3. Rules engine detects events accurately (verified by tests)
4. Event chips update brush and triage panel
5. Model ON/OFF toggle works with abortable agent flow
6. pnpm self-check passes with deterministic output
7. ≥3 unit tests and ≥2 E2E tests pass

## Performance & Accessibility Budgets
- **LCP:** 2500ms
- **CLS:** 0.1
- **TTI:** 3500ms
- **Tactics:**
  - Lazy-load heavy routes
  - Preconnect fonts with font-display: swap
  - Memoize chart transforms
  - Workerize XLSX parsing for large files (future enhancement)
  - ARIA summaries for charts, focus styles, tab order, ESC to close popovers
