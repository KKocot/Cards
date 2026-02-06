import { memo } from "react";
import type { GameStatus } from "@/types/game";

/**
 * Props for GameResult component
 */
interface GameResultProps {
  result: string;
  game_status: GameStatus;
}

/**
 * Toast overlay component for game round results
 * - Displays result as centered absolute overlay
 * - Auto-hides after 2 seconds via use_game hook
 * - Color-coded: Green (player), Red (NPC), Yellow (draw)
 */
const GameResultComponent = ({ result, game_status }: GameResultProps) => {
  if (!result) {
    return null;
  }

  // Determine result color based on content and game status
  const get_result_color = () => {
    // Check game status first
    if (game_status === "player_wins") {
      return "text-green-400 bg-green-900/90 border-green-500/70";
    }
    if (game_status === "npc_wins") {
      return "text-red-400 bg-red-900/90 border-red-500/70";
    }

    // Check result text for round outcomes
    if (result.toLowerCase().includes("player wins")) {
      return "text-green-400 bg-green-900/90 border-green-500/70";
    }
    if (
      result.toLowerCase().includes("blackjack") ||
      result.toLowerCase().includes("captain")
    ) {
      return "text-red-400 bg-red-900/90 border-red-500/70";
    }
    if (result.toLowerCase().includes("draw") || result.toLowerCase().includes("war")) {
      return "text-yellow-400 bg-yellow-900/90 border-yellow-500/70";
    }
    if (result.toLowerCase().includes("tie")) {
      return "text-gray-400 bg-gray-900/90 border-gray-500/70";
    }

    // Default neutral
    return "text-white bg-white/20 border-white/40";
  };

  const color_classes = get_result_color();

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
