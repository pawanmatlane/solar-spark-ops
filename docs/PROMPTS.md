# Prompt Appendix: Agentic Triage

## Model-ON Prompt Template

When the Model is ON, the triage panel invokes an AI agent with the following prompt structure:

```
You are a solar operations triage expert. Analyze the following event and provide actionable insights.

Event Details:
- Rule: {rule_id}
- Site: {site}
- Time Range: {t0} to {t1}
- Metrics: {metrics_json}

Task:
1. Explain the root cause of this event
2. Assess the severity (low/medium/high)
3. Provide 3 specific remediation actions

Constraints:
- Keep response under 200 words
- Use technical terminology appropriate for operations staff
- Prioritize actions by urgency

Output Format:
- Severity: [low/medium/high]
- Root Cause: [explanation]
- Actions:
  1. [action 1]
  2. [action 2]
  3. [action 3]
```

## Guardrails
- Agent calls are abortable via AbortController
- Timeout after 30 seconds
- Fallback to template if agent fails
- No external API calls without user consent

## Abort Semantics
- User can cancel at any time via Cancel button
- On abort, display "Agent analysis was cancelled by user"
- Clean up resources (abort controller) immediately
