import { memo, useEffect, useMemo } from "react";
import type { RoundHistoryEntry } from "@/types/game";

/**
 * Props for HistoryPanel component
 */
interface HistoryPanelProps {
  history: RoundHistoryEntry[];
  is_open: boolean;
  on_close: () => void;
}

/**
 * Determines if a card suit is red (hearts, diamonds)
 */
const is_red_suit = (suit: string): boolean => {
  return suit === "\u2665\uFE0E" || suit === "\u2666\uFE0E";
};

/**
 * Returns color classes for a card based on its suit
 */
const get_suit_color = (suit: string): string => {
  return is_red_suit(suit) ? "text-red-500" : "text-white";
};

/**
 * Returns label and color classes for round winner
 */
const get_winner_display = (
  winner: RoundHistoryEntry["winner"]
): { label: string; color: string } => {
  switch (winner) {
    case "player":
      return { label: "Player", color: "text-green-400" };
    case "npc":
      return { label: "NPC", color: "text-red-400" };
    case "draw":
      return { label: "Draw", color: "text-yellow-400" };
    default:
      return { label: "-", color: "text-gray-400" };
  }
};

/**
 * Single round entry row in history panel
 */
const RoundEntry = memo(({ entry }: { entry: RoundHistoryEntry }) => {
  const winner_display = get_winner_display(entry.winner);

  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-900/40 text-sm">
      {/* Round number */}
      <span className="text-green-500/70 font-mono text-xs w-7 shrink-0">
        #{entry.round_number}
      </span>

      {/* Player card */}
      <span className={`font-bold ${get_suit_color(entry.player_card.suit)}`}>
        {entry.player_card.value}
        {entry.player_card.suit}
      </span>

      <span className="text-green-600/50 text-xs">vs</span>

      {/* NPC card */}
      <span className={`font-bold ${get_suit_color(entry.npc_card.suit)}`}>
        {entry.npc_card.value}
        {entry.npc_card.suit}
      </span>

      {/* Spacer */}
      <span className="flex-1" />

      {/* War indicator */}
      {entry.is_war && (
        <span className="text-yellow-400 font-bold text-xs px-1.5 py-0.5 bg-yellow-900/40 rounded">
          War!
        </span>
      )}

      {/* Winner */}
      <span className={`font-semibold text-xs ${winner_display.color}`}>
        {winner_display.label}
      </span>

      {/* Cards won */}
      <span className="text-green-400/60 text-xs w-6 text-right shrink-0">
        {entry.cards_won > 0 ? `+${entry.cards_won}` : ""}
      </span>
    </div>
  );
});

RoundEntry.displayName = "RoundEntry";

/**
 * Sliding side panel showing round-by-round game history
 * Opens from the right side with a slide transition
 */
const HistoryPanelComponent = ({
  history,
  is_open,
  on_close,
}: HistoryPanelProps) => {
  const reversed_history = useMemo(() => [...history].reverse(), [history]);

  useEffect(() => {
    if (!is_open) return;

    const handle_keydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        on_close();
      }
    };

    document.addEventListener("keydown", handle_keydown);
    return () => {
      document.removeEventListener("keydown", handle_keydown);
    };
  }, [is_open, on_close]);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 z-30 bg-black/30 transition-opacity duration-300 ${is_open ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={on_close}
        aria-hidden="true"
      />

      <div
        className={`fixed top-0 right-0 h-full w-64 md:w-72 z-40 bg-green-950/95 backdrop-blur-sm border-l border-green-700/50 flex flex-col transition-transform duration-300 ${is_open ? "translate-x-0" : "translate-x-full"}`}
        role="complementary"
        aria-label="Round history"
      >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-green-700/50">
        <h2 className="text-white font-bold text-lg">History</h2>
        <button
          onClick={on_close}
          aria-label="Close history panel"
          className="text-green-400 hover:text-white transition-colors p-1 rounded focus:outline-none focus:ring-2 focus:ring-green-400"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Round list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {reversed_history.length === 0 ? (
          <p className="text-green-600/60 text-sm text-center mt-8">
            No rounds played yet
          </p>
        ) : (
          reversed_history.map((entry) => (
            <RoundEntry key={entry.round_number} entry={entry} />
          ))
        )}
      </div>
    </div>
    </>
  );
};

HistoryPanelComponent.displayName = "HistoryPanel";

export const HistoryPanel = memo(HistoryPanelComponent);
