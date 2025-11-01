import { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Brush, ResponsiveContainer } from "recharts";
import { useDataStore } from "@/state/data";
import { format } from "date-fns";

export function TimeSeriesWithBrush() {
  const { rows, selectedSite, brush, setBrush } = useDataStore();

  const filteredRows = useMemo(() => {
    return selectedSite === "ALL" ? rows : rows.filter((r) => r.site === selectedSite);
  }, [rows, selectedSite]);

  const chartData = useMemo(() => {
    return filteredRows.map((r) => ({
      ts: r.ts.getTime(),
      power: r.power || 0,
      label: format(r.ts, "HH:mm"),
    }));
  }, [filteredRows]);

  const handleBrushChange = (range: any) => {
    if (range && range.startIndex !== undefined && range.endIndex !== undefined) {
      const start = chartData[range.startIndex]?.ts;
      const end = chartData[range.endIndex]?.ts;
      if (start && end) {
        setBrush(start, end);
      }
    }
  };

  if (chartData.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        No data to display. Upload XLSX files to see time-series.
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full" role="figure" aria-label="Power over time chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="label"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 12 }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 12 }}
            label={{ value: "Power (kW)", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.5rem",
            }}
            labelStyle={{ color: "hsl(var(--foreground))" }}
          />
          <Line
            type="monotone"
            dataKey="power"
            stroke="hsl(var(--primary))"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Brush
            dataKey="label"
            height={30}
            stroke="hsl(var(--primary))"
            fill="hsl(var(--card))"
            onChange={handleBrushChange}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
