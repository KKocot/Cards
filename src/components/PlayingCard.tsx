import { memo } from "react";
import type { Card, RoundWinner } from "@/types/game";

/**
 * Props for PlayingCard component
 */
interface PlayingCardProps {
  card?: Card;
  face_down?: boolean;
  collecting_winner?: RoundWinner;
}

/**
 * Playing card component with realistic card design
 * Supports face-up, face-down, and placeholder states
 */
const PlayingCardComponent = ({ card, face_down = false, collecting_winner }: PlayingCardProps) => {
  // Empty placeholder - no card
  if (!card) {
    return (
      <div
        className="card-size border-2 border-dashed border-green-600/40 rounded-lg bg-green-900/20"
        role="img"
        aria-label="Empty card slot"
      />
    );
  }

  // Determine card color based on suit
  const is_red = card.suit === "♥︎" || card.suit === "♦︎";
  const text_color = is_red ? "text-red-600" : "text-gray-900";

  // Face down - show card back
  if (face_down) {
    return (
      <div
        className="card-size bg-gradient-to-br from-blue-700 to-blue-900 rounded-lg border-2 border-white shadow-xl relative overflow-hidden"
        role="img"
        aria-label="Face-down card"
      >
        {/* Pattern overlay */}
        <div className="absolute inset-0 opacity-30">
          <div className="grid grid-cols-4 grid-rows-6 h-full">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="border border-blue-400/20" />
            ))}
          </div>
        </div>
        {/* Center diamond pattern */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 md:w-12 md:h-12 bg-blue-500/40 rotate-45 rounded-sm" />
        </div>
      </div>
    );
  }

  // Determine collecting animation class
  const get_collecting_class = () => {
    if (!collecting_winner) return "";
    if (collecting_winner === "player") return "animate-collect-to-player";
    if (collecting_winner === "npc") return "animate-collect-to-npc";
    if (collecting_winner === "draw") return "animate-collect-to-draw";
    return "";
  };

  const collecting_class = get_collecting_class();

  // Face up - show card value and suit
  return (
    <div
      className={`card-size bg-white rounded-lg border-2 border-gray-300 shadow-xl relative transform transition-all ${collecting_class ? "" : "hover:scale-105 hover:shadow-2xl"} ${collecting_class || "animate-card-reveal"}`}
      role="img"
      aria-label={`${card.value} of ${card.suit}`}
    >
      {/* Top left corner */}
      <div className={`absolute top-1 left-1 md:top-2 md:left-2 text-lg md:text-2xl font-bold leading-none ${text_color}`}>
        <div>{card.value}</div>
        <div className="text-sm md:text-xl">{card.suit}</div>
      </div>

      {/* Center suit */}
      <div className={`absolute inset-0 flex items-center justify-center text-3xl md:text-5xl ${text_color}`}>
        {card.suit}
      </div>

      {/* Bottom right corner (rotated) */}
      <div className={`absolute bottom-1 right-1 md:bottom-2 md:right-2 text-lg md:text-2xl font-bold leading-none ${text_color} rotate-180`}>
        <div>{card.value}</div>
        <div className="text-sm md:text-xl">{card.suit}</div>
      </div>
    </div>
  );
};

PlayingCardComponent.displayName = "PlayingCard";

export const PlayingCard = memo(PlayingCardComponent);
