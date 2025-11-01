import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useDataStore } from "@/state/data";
import { format, startOfDay } from "date-fns";

export function CrossSiteDaily() {
  const { rows } = useDataStore();

  const chartData = useMemo<{ data: any[]; sites: string[] }>(() => {
    if (rows.length === 0) return { data: [], sites: [] };

    // Group by day and site
    const dayMap = new Map<string, Map<string, number>>();

    rows.forEach((row) => {
      if (row.power === undefined) return;
      
      const dayKey = format(startOfDay(row.ts), "yyyy-MM-dd");
      if (!dayMap.has(dayKey)) {
        dayMap.set(dayKey, new Map());
      }
      const siteMap = dayMap.get(dayKey)!;
      siteMap.set(row.site, (siteMap.get(row.site) || 0) + row.power);
    });

    // Convert to chart format
    const sites = Array.from(new Set(rows.map((r) => r.site)));
    const data = Array.from(dayMap.entries()).map(([day, siteMap]) => {
      const entry: any = { day: format(new Date(day), "MMM d") };
      sites.forEach((site) => {
        entry[site] = (siteMap.get(site) || 0) / 1000; // Convert to MWh
      });
      return entry;
    });

    return { data, sites };
  }, [rows]);

  if (chartData.data.length === 0 || chartData.sites.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center text-muted-foreground">
        No daily energy data available.
      </div>
    );
  }

  const colors = ["#6ee7ff", "#2dd4bf", "#f59e0b", "#ef4444", "#8b5cf6"];

  return (
    <div className="h-[250px] w-full" role="figure" aria-label="Daily energy by site">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData.data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="day"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 11 }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 12 }}
            label={{ value: "Energy (MWh)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.5rem",
            }}
          />
          <Legend />
          {chartData.sites.map((site, idx) => (
            <Bar
              key={site}
              dataKey={site}
              fill={colors[idx % colors.length]}
              stackId="a"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
