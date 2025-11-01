# Solar Ops Mini-Cockpit

A fast, accessible in-browser solar operations dashboard built with React, TypeScript, and Vite.

## Features

- **XLSX Ingestion**: Upload 3 XLSX files with ts, site, pf, voltage, power columns
- **Interactive Charts**: Time-series with brush, PF histogram, cross-site daily energy
- **Rules Engine**: Detects Low PF (R1), Voltage Instability (R2), Idle Period (R3)
- **Event Chips**: Click to focus brush and view triage analysis
- **Agentic Triage**: Model ON/OFF toggle with template fallback
- **Logs Page**: System logs with filtering and clear functionality
- **Self-Check Script**: Deterministic verification of data processing

## Tech Stack

- **Framework**: Vite + React + TypeScript
- **State**: Zustand
- **Charts**: Recharts
- **Data**: xlsx (SheetJS), zod validation
- **Dates**: date-fns
- **Tests**: Vitest + Playwright
- **Style**: Tailwind CSS (dark Web3-inspired theme)

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Run unit tests
pnpm test

# Run E2E tests
pnpm e2e

# Run self-check script
pnpm self-check
```

## Performance & Accessibility

- **LCP**: < 2.5s
- **CLS**: < 0.1
- **TTI**: < 3.5s
- **Accessibility**: ARIA labels, keyboard navigation, high contrast
- **Reduced Motion**: Respects prefers-reduced-motion

## Documentation

- [PRD](docs/PRD.md) - Product requirements and success criteria
- [Prompts](docs/PROMPTS.md) - AI agent prompt templates and guardrails
- [Orchestration](docs/ORCHESTRATION.md) - Data flow and interaction diagrams
- [ADR-001](docs/ADR-001-STATE.md) - State management decision (Zustand)
- [ADR-002](docs/ADR-002-CHARTS.md) - Chart library decision (Recharts)

## Project Structure

```
src/
├── charts/           # Recharts components
├── components/       # UI components
├── features/         # Feature modules (TriagePanel)
├── pages/            # Route pages (App, LogsPage)
├── rules/            # Rules engine logic
├── state/            # Zustand stores
├── types/            # TypeScript types
└── utils/            # Utility functions

tests/                # Unit tests (Vitest)
e2e/                  # E2E tests (Playwright)
scripts/              # Node scripts (self-check)
docs/                 # Documentation
selfcheck/data/       # Test data for self-check
```

## License

MIT
