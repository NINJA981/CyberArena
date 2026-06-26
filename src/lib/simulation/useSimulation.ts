import { useSyncExternalStore } from "react";
import { simStore } from "./store";

export function useSimulation() {
  return useSyncExternalStore(simStore.subscribe, simStore.getSnapshot, simStore.getSnapshot);
}

export { simStore };
