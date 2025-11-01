import { useState } from "react";
import { RuleEvent } from "@/types";
import { useModelStore } from "@/state/model";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Loader2, X } from "lucide-react";

interface TriagePanelProps {
  event: RuleEvent | null;
}

export function TriagePanel({ event }: TriagePanelProps) {
  const { modelOn, setModelOn } = useModelStore();
  const [agentState, setAgentState] = useState<"idle" | "running" | "aborted" | "failed">("idle");
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [analysis, setAnalysis] = useState<string>("");

  if (!event) {
    return (
      <Card className="p-6">
        <p className="text-muted-foreground text-center">
          Select an event chip to view triage analysis
        </p>
      </Card>
    );
  }

  const handleModelToggle = (checked: boolean) => {
    setModelOn(checked);
    setAgentState("idle");
    if (abortController) {
      abortController.abort();
      setAbortController(null);
    }
  };

  const runAgent = async () => {
    const controller = new AbortController();
    setAbortController(controller);
    setAgentState("running");
    setAnalysis("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/triage-analysis`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ event }),
          signal: controller.signal,
        }
      );

      if (!response.ok) throw new Error("Failed to get analysis");

      const data = await response.json();
      
      if (!controller.signal.aborted) {
        setAnalysis(data.analysis);
        setAgentState("idle");
      }
    } catch (error) {
      if (controller.signal.aborted) {
        setAgentState("aborted");
      } else {
        console.error("Agent analysis error:", error);
        setAgentState("failed");
      }
    } finally {
      setAbortController(null);
    }
  };

  const handleAbort = () => {
    if (abortController) {
      abortController.abort();
    }
  };

  const renderTemplate = () => {
    const { rule, metrics, site } = event;

    switch (rule) {
      case "R1_LOW_PF":
        return (
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>
              <strong>R1_LOW_PF</strong> detected at <strong>{site}</strong> with average PF of{" "}
              <span className="text-warn">{metrics.avgPF?.toFixed(3)}</span> over{" "}
              <strong>{metrics.minutes?.toFixed(1)} minutes</strong>.
            </li>
            <li>
              Power factor below 0.85 threshold indicates reactive power issues, potentially causing inefficiency
              or equipment stress.
            </li>
            <li>
              Recommended actions: Check inverter settings, inspect capacitor banks, review load patterns.
            </li>
          </ul>
        );
      case "R2_V_INSTAB":
        return (
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>
              <strong>R2_V_INSTAB</strong> detected at <strong>{site}</strong> with voltage standard deviation of{" "}
              <span className="text-bad">{metrics.stddev?.toFixed(2)}V</span> over{" "}
              <strong>{metrics.points} data points</strong>.
            </li>
            <li>
              High voltage variability suggests grid instability, inverter oscillations, or external grid disturbances.
            </li>
            <li>
              Recommended actions: Inspect grid connection, review inverter logs, check for external faults.
            </li>
          </ul>
        );
      case "R3_IDLE":
        return (
          <ul className="list-disc list-inside space-y-2 text-sm">
            <li>
              <strong>R3_IDLE</strong> detected at <strong>{site}</strong> during daylight hours (9AM-5PM) for{" "}
              <strong>{metrics.minutes?.toFixed(1)} minutes</strong>.
            </li>
            <li>
              Zero or near-zero power output during expected production hours indicates potential system outage, 
              shading, or inverter shutdown.
            </li>
            <li>
              Recommended actions: Verify system status, check for breaker trips, inspect physical obstructions.
            </li>
          </ul>
        );
      default:
        return <p className="text-sm text-muted-foreground">No template available for this rule.</p>;
    }
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Triage Analysis</h3>
        <div className="flex items-center gap-2">
          <Label htmlFor="model-switch" className="text-sm">
            Model {modelOn ? "ON" : "OFF"}
          </Label>
          <Switch
            id="model-switch"
            checked={modelOn}
            onCheckedChange={handleModelToggle}
            aria-label="Toggle AI model analysis"
          />
        </div>
      </div>

      <div className="border-t border-border pt-4">
        {!modelOn ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">Template Analysis</p>
            {renderTemplate()}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">AI Agent Analysis</p>
            
            {agentState === "idle" && (
              <Button onClick={runAgent} className="w-full">
                Run Agent Analysis
              </Button>
            )}

            {agentState === "running" && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Agent running...</span>
                </div>
                <Button onClick={handleAbort} variant="outline" size="sm" className="w-full">
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}

            {agentState === "aborted" && (
              <div className="text-warn text-sm">
                Agent analysis was cancelled by user.
              </div>
            )}

            {agentState === "failed" && (
              <div className="text-bad text-sm">
                Agent analysis failed. Please try again.
              </div>
            )}

            {agentState === "idle" && analysis && (
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <div className="whitespace-pre-wrap text-sm">{analysis}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
