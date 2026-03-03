import { useRef, useCallback } from "react";

/**
 * Timeout keys used in the game
 */
type TimeoutKey = "npc" | "resolve" | "collect" | "result_clear" | "war";

/**
 * Manages multiple named timeouts with refs for cleanup.
 * Provides set/clear per key and a clear_all for reset.
 */
export function useGameTimeouts() {
  const refs = useRef<Record<TimeoutKey, number | null>>({
    npc: null,
    resolve: null,
    collect: null,
    result_clear: null,
    war: null,
  });

  const set_timeout = useCallback(
    (key: TimeoutKey, callback: () => void, delay: number) => {
      if (refs.current[key] !== null) {
        clearTimeout(refs.current[key]);
      }
      refs.current[key] = window.setTimeout(callback, delay);
    },
    []
  );

  const clear_timeout = useCallback((key: TimeoutKey) => {
    if (refs.current[key] !== null) {
      clearTimeout(refs.current[key]);
      refs.current[key] = null;
    }
  }, []);

  const TIMEOUT_KEYS: TimeoutKey[] = [
    "npc",
    "resolve",
    "collect",
    "result_clear",
    "war",
  ];

  const clear_all = useCallback(() => {
    for (const key of TIMEOUT_KEYS) {
      if (refs.current[key] !== null) {
        clearTimeout(refs.current[key]);
        refs.current[key] = null;
      }
    }
  }, []);

  return { set_timeout, clear_timeout, clear_all };
}
