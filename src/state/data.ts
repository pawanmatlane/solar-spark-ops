import { create } from "zustand";
import { Row } from "@/types";

interface DataState {
  rows: Row[];
  brush: { t0: number | null; t1: number | null };
  selectedSite: string;
  setRows: (rows: Row[]) => void;
  setBrush: (t0: number | null, t1: number | null) => void;
  setSelectedSite: (site: string) => void;
}

export const useDataStore = create<DataState>((set) => ({
  rows: [],
  brush: { t0: null, t1: null },
  selectedSite: "ALL",
  setRows: (rows) => set({ rows }),
  setBrush: (t0, t1) => set({ brush: { t0, t1 } }),
  setSelectedSite: (site) => set({ selectedSite: site }),
}));
