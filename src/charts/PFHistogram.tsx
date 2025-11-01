import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useDataStore } from "@/state/data";

export function PFHistogram() {
  const { rows, selectedSite } = useDataStore();

  const chartData = useMemo(() => {
    const filteredRows = selectedSite === "ALL" ? rows : rows.filter((r) => r.site === selectedSite);
    const pfValues = filteredRows.map((r) => r.pf).filter((pf): pf is number => pf !== undefined);

    if (pfValues.length === 0) return [];

    // Create 10 bins from 0.0 to 1.0
    const bins = Array.from({ length: 10 }, (_, i) => ({
      range: `${(i * 0.1).toFixed(1)}-${((i + 1) * 0.1).toFixed(1)}`,
      count: 0,
    }));

    pfValues.forEach((pf) => {
      const binIndex = Math.min(Math.floor(pf * 10), 9);
      bins[binIndex].count++;
    });

    return bins;
  }, [rows, selectedSite]);

  if (chartData.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center text-muted-foreground">
        No power factor data available.
      </div>
    );
  }

  return (
    <div className="h-[250px] w-full" role="figure" aria-label="Power factor histogram">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="range"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 11 }}
            label={{ value: "Power Factor Range", position: "insideBottom", offset: -5 }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fontSize: 12 }}
            label={{ value: "Count", angle: -90, position: "insideLeft" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "0.5rem",
            }}
          />
          <Bar dataKey="count" fill="hsl(var(--primary))" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
