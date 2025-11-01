import { create } from "zustand";

interface ModelState {
  modelOn: boolean;
  setModelOn: (value: boolean) => void;
}

export const useModelStore = create<ModelState>((set) => ({
  modelOn: false,
  setModelOn: (value) => set({ modelOn: value }),
}));
