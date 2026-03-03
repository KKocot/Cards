import { memo } from "react";
import type { RoundWinner } from "@/types/game";

/**
 * Props for GameResult component
 */
interface GameResultProps {
  result: string;
  winner: RoundWinner;
}

/**
 * Color classes for each winner type
 */
const WINNER_COLORS = {
  player: "text-green-400 bg-green-900/90 border-green-500/70",
  npc: "text-red-400 bg-red-900/90 border-red-500/70",
  draw: "text-yellow-400 bg-yellow-900/90 border-yellow-500/70",
} as const;

const DEFAULT_COLORS = "text-white bg-white/20 border-white/40";

/**
 * Toast overlay component for game round results
 * - Displays result as centered absolute overlay
 * - Auto-hides after 2 seconds via useGame hook
 * - Color-coded: Green (player), Red (NPC), Yellow (draw)
 */
const GameResultComponent = ({ result, winner }: GameResultProps) => {
  if (!result) {
    return null;
  }

  const color_classes = winner ? WINNER_COLORS[winner] : DEFAULT_COLORS;

  return (
    <div
      className={`
        absolute top-1/2 left-1/2
        px-5 py-3 md:px-6 md:py-4
        rounded-xl border-2 shadow-2xl
        font-bold text-sm md:text-base text-center
        z-50 pointer-events-none
        animate-toast-in
        ${color_classes}
      `}
      style={{
        transform: "translate(-50%, -50%)",
      }}
      role="status"
      aria-live="polite"
    >
      {result}
    </div>
  );
};

GameResultComponent.displayName = "GameResult";

export const GameResult = memo(GameResultComponent);
