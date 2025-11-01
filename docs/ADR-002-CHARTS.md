# ADR-002: Recharts with Brush vs Canvas

## Status
Accepted

## Context
We need to render three charts:
1. Time-series with interactive brush
2. PF histogram
3. Cross-site daily energy (stacked bars)

Requirements:
- Accessible (ARIA labels, keyboard navigation)
- Performant (handle 10K+ data points)
- Interactive (brush, tooltips)

## Decision
Use Recharts with Brush component for all charts.

## Rationale

### Development Speed
- Recharts provides declarative React components
- Built-in Brush, Tooltip, Legend components
- No need to write D3 boilerplate

### Accessibility
- Recharts renders SVG with semantic structure
- Can add ARIA labels to chart containers
- Works with screen readers (with proper labeling)

### Performance
- Recharts handles virtualization for large datasets
- Can disable animations for better performance
- Memoization of data transforms prevents unnecessary re-renders

### Trade-offs
- Canvas (e.g., Chart.js, Plotly) would be faster for 100K+ points
- But adds complexity for accessibility (need custom ARIA live regions)
- SVG is easier to inspect/debug in DevTools

### Alternative Considered: D3 + Canvas
- Pros: Maximum performance, full control
- Cons: More code, harder to maintain, accessibility requires custom work

## Consequences
- Charts are accessible by default (with ARIA labels)
- Easier to maintain and extend
- May need to optimize for very large datasets (>50K points) in future
- Brush interaction works out-of-the-box with Recharts
