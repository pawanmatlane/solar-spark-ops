# ADR-001: Choose Zustand over Redux Toolkit

## Status
Accepted

## Context
We need a state management solution for handling:
- Data rows (large arrays, frequent updates)
- Brush selection state (shared across charts)
- Model toggle state
- Logs (append-only)

## Decision
Use Zustand instead of Redux Toolkit.

## Rationale

### Bundle Size
- Zustand: ~1KB gzipped
- Redux Toolkit: ~13KB gzipped (includes Immer, Reselect, Redux Thunk)
- For this project, we don't need the full Redux ecosystem

### Selector Performance
- Zustand supports built-in selectors with shallow equality checks
- No need for memoization libraries like Reselect
- Simpler mental model for selecting slices of state

### Developer Experience
- Zustand: Less boilerplate (no actions, reducers, slices)
- Direct state mutation syntax (under the hood uses Immer-like pattern)
- Easier to onboard new developers

### Trade-offs
- Redux Toolkit has better DevTools integration
- Redux has a larger ecosystem of middleware
- For this project, we don't need time-travel debugging or complex middleware

## Consequences
- Faster initial load time due to smaller bundle
- Simpler codebase with less boilerplate
- May need to add custom DevTools integration if debugging becomes complex
