import { create } from "zustand";
import { LogItem } from "@/types";

interface LogsState {
  items: LogItem[];
  push: (level: LogItem["level"], message: string, data?: any) => void;
  clear: () => void;
}

export const useLogsStore = create<LogsState>((set) => ({
  items: [],
  push: (level, message, data?) =>
    set((state) => ({
      items: [
        ...state.items,
        {
          timestamp: new Date(),
          level,
          message,
          data,
        },
      ],
    })),
  clear: () => set({ items: [] }),
}));
