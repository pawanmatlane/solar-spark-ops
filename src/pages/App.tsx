import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { XlsxIngest } from "@/components/XlsxIngest";
import { EventChips } from "@/components/EventChips";
import { TriagePanel } from "@/features/TriagePanel";
import { TimeSeriesWithBrush } from "@/charts/TimeSeriesWithBrush";
import { PFHistogram } from "@/charts/PFHistogram";
import { CrossSiteDaily } from "@/charts/CrossSiteDaily";
import { useDataStore } from "@/state/data";
import { runAllRules } from "@/rules/rules";
import { RuleEvent } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText } from "lucide-react";

function App() {
  const { rows, selectedSite, setSelectedSite, setBrush } = useDataStore();
  const [selectedEvent, setSelectedEvent] = useState<RuleEvent | null>(null);

  const events = useMemo(() => {
    if (rows.length === 0) return [];
    return runAllRules(rows);
  }, [rows]);

  const sites = useMemo(() => {
    return Array.from(new Set(rows.map((r) => r.site)));
  }, [rows]);

  const handleEventClick = (event: RuleEvent) => {
    setSelectedEvent(event);
    setBrush(event.t0, event.t1);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary">Solar Ops Mini-Cockpit</h1>
              <p className="text-sm text-muted-foreground">Real-time solar operations monitoring</p>
            </div>
            <Link to="/logs">
              <Button variant="outline" size="sm">
                <FileText className="mr-2 h-4 w-4" />
                Logs
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Controls */}
        <Card className="p-6">
          <div className="flex flex-wrap gap-4 items-center">
            <XlsxIngest />
            <div className="flex items-center gap-2">
              <label htmlFor="site-select" className="text-sm font-medium">
                Site:
              </label>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger id="site-select" className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Sites</SelectItem>
                  {sites.map((site) => (
                    <SelectItem key={site} value={site}>
                      {site}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {rows.length > 0 && (
              <div className="text-sm text-muted-foreground">
                {rows.length} data points loaded · {events.length} events detected
              </div>
            )}
          </div>
        </Card>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Power Time Series</h2>
            <TimeSeriesWithBrush />
          </Card>

          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Power Factor Distribution</h2>
            <PFHistogram />
          </Card>

          <Card className="p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Daily Energy by Site</h2>
            <CrossSiteDaily />
          </Card>
        </div>

        {/* Events */}
        {events.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Detected Events</h2>
            <EventChips
              events={events}
              onEventClick={handleEventClick}
              selectedEventId={selectedEvent?.id}
            />
          </Card>
        )}

        {/* Triage */}
        <TriagePanel event={selectedEvent} />
      </main>

      <footer className="border-t border-border mt-16 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Solar Ops Mini-Cockpit · Production-Ready Dashboard
        </div>
      </footer>
    </div>
  );
}

export default App;
