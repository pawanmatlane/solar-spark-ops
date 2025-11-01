import { Link } from "react-router-dom";
import { useLogsStore } from "@/state/logs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";
import { ArrowLeft, Trash2 } from "lucide-react";

export default function LogsPage() {
  const { items, clear } = useLogsStore();

  const levelColors = {
    info: "text-cyan-400",
    warn: "text-amber-400",
    error: "text-red-400",
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-bold">System Logs</h1>
                <p className="text-sm text-muted-foreground">{items.length} log entries</p>
              </div>
            </div>
            <Button onClick={clear} variant="destructive" size="sm">
              <Trash2 className="mr-2 h-4 w-4" />
              Clear Logs
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {items.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No logs yet. Upload files to generate logs.</p>
          </Card>
        ) : (
          <Card className="divide-y divide-border">
            {items.map((log, idx) => (
              <div key={idx} className="p-4 hover:bg-card/50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                    {format(log.timestamp, "yyyy-MM-dd HH:mm:ss.SSS")}
                  </div>
                  <div className={`text-xs font-semibold uppercase ${levelColors[log.level]} whitespace-nowrap`}>
                    {log.level}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{log.message}</p>
                    {log.data && (
                      <details className="mt-2">
                        <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                          View Data
                        </summary>
                        <pre className="mt-2 text-xs bg-secondary/20 p-2 rounded overflow-x-auto">
                          {JSON.stringify(log.data, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </Card>
        )}
      </main>
    </div>
  );
}
