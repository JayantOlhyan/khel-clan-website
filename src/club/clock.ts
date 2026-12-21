import { useSyncExternalStore } from "react";
let now = Date.now();
function subscribe(notify: () => void) {
  const timer = setInterval(() => {
    now = Date.now();
    notify();
  }, 15000);
  return () => clearInterval(timer);
}
export function useClock() {
  return useSyncExternalStore(subscribe, () => now);
}
