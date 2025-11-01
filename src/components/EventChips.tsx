import { RuleEvent } from "@/types";
import { useDataStore } from "@/state/data";
import { format } from "date-fns";

interface EventChipsProps {
  events: RuleEvent[];
  onEventClick: (event: RuleEvent) => void;
  selectedEventId?: string;
}

const ruleLabels: Record<RuleEvent["rule"], string> = {
  R1_LOW_PF: "Low PF",
  R2_V_INSTAB: "Voltage",
  R3_IDLE: "Idle",
};

const ruleColors: Record<RuleEvent["rule"], string> = {
  R1_LOW_PF: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  R2_V_INSTAB: "bg-red-500/20 text-red-300 border-red-500/30",
  R3_IDLE: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
};

export function EventChips({ events, onEventClick, selectedEventId }: EventChipsProps) {
  const selectedSite = useDataStore((s) => s.selectedSite);

  const filteredEvents = selectedSite === "ALL"
    ? events
    : events.filter((e) => e.site === selectedSite);

  if (filteredEvents.length === 0) {
    return (
      <div className="text-muted-foreground text-sm">
        No events detected for the selected site.
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2" role="list" aria-label="Detected events">
      {filteredEvents.map((event) => {
        const isSelected = event.id === selectedEventId;
        return (
          <button
            key={event.id}
            onClick={() => onEventClick(event)}
            className={`
              px-3 py-1.5 rounded-md border text-xs font-medium
              transition-all duration-200
              hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary
              ${ruleColors[event.rule]}
              ${isSelected ? "ring-2 ring-primary" : ""}
            `}
            role="listitem"
            aria-label={`${ruleLabels[event.rule]} event at ${event.site} on ${format(event.t0, "MMM d, HH:mm")}`}
          >
            <span className="font-semibold">{ruleLabels[event.rule]}</span>
            <span className="mx-1.5">·</span>
            <span className="opacity-80">{event.site}</span>
            <span className="mx-1.5">·</span>
            <span className="opacity-70 text-xs">{format(event.t0, "HH:mm")}</span>
          </button>
        );
      })}
    </div>
  );
}
