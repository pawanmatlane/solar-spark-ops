# Orchestration Flow

## Data Flow Diagram

```
┌──────────────┐
│ XLSX Files   │
└──────┬───────┘
       │ (upload)
       ▼
┌──────────────────┐
│ XlsxIngest       │──► Validate with Zod ──► Store in Zustand
└──────┬───────────┘
       │
       ▼
┌──────────────────┐
│ Rules Engine     │──► Detect Events (R1, R2, R3)
└──────┬───────────┘
       │
       ▼
┌──────────────────┐         ┌──────────────┐
│ Event Chips      │◄────────┤ User Click   │
└──────┬───────────┘         └──────────────┘
       │
       ▼
┌──────────────────┐
│ Set Brush Range  │──► Update Charts (linked interaction)
└──────┬───────────┘
       │
       ▼
┌──────────────────┐         ┌──────────────────┐
│ Triage Panel     │◄────────┤ Model ON/OFF     │
└──────┬───────────┘         └──────────────────┘
       │
       ├─► Model OFF: Template Analysis (deterministic)
       │
       └─► Model ON: Agent Call (abortable)
                │
                ├─► Running ──► Cancel ──► Aborted
                │
                └─► Success/Failed
```

## Chart Interaction Flow

1. User uploads XLSX → Data stored in Zustand
2. Charts render from filtered data (by selected site)
3. User clicks Event Chip → Brush updates [t0, t1]
4. Brush change triggers TimeSeriesWithBrush re-render
5. Triage panel displays analysis for selected event

## Agent Flow (Model ON)

1. User toggles Model ON
2. User clicks event chip → Triage panel shows "Run Agent Analysis" button
3. User clicks button → Agent state = "running"
4. Agent call initiated with AbortController
5. User can cancel → state = "aborted"
6. On success → state = "idle", display results
7. On failure → state = "failed", show error message
