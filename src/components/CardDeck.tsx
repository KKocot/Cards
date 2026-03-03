import { memo } from "react";

/**
 * Props for CardDeck component
 */
interface CardDeckProps {
  count: number;
  label: string;
  clickable?: boolean;
  on_click?: () => void;
}

/**
 * Card deck component showing stacked cards with count
 * Creates visual effect of multiple cards stacked together
 */
const CardDeckComponent = ({ count, label, clickable = false, on_click }: CardDeckProps) => {
  const handle_click = () => {
    if (clickable && on_click && count > 0) {
      on_click();
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 md:gap-3">
      {/* Stacked cards effect */}
      <div
        className={`relative card-size ${
          clickable && count > 0
            ? "cursor-pointer animate-pulse-glow hover:scale-105 transition-transform"
            : ""
        }`}
        role={clickable ? "button" : "img"}
        aria-label={`${label} deck with ${count} cards`}
        onClick={handle_click}
        tabIndex={clickable && count > 0 ? 0 : -1}
        onKeyDown={(e) => {
          if (clickable && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handle_click();
          }
        }}
      >
        {/* Stack layers - create depth effect */}
        {count > 0 && (
          <>
            {/* Back card */}
            <div className="absolute top-1 left-1 card-size bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg border-2 border-white shadow-lg" />
            {/* Middle card */}
            <div className="absolute top-0.5 left-0.5 card-size bg-gradient-to-br from-blue-700 to-blue-900 rounded-lg border-2 border-white shadow-lg" />
            {/* Front card */}
            <div className="absolute top-0 left-0 card-size bg-gradient-to-br from-blue-700 to-blue-900 rounded-lg border-2 border-white shadow-xl overflow-hidden">
              <div className="relative w-full h-full">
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
            </div>
          </>
        )}

        {/* Empty state */}
        {count === 0 && (
          <div className="card-size border-2 border-dashed border-gray-500/30 rounded-lg bg-gray-800/10" />
        )}
      </div>

      {/* Label and count */}
      <div className="text-center leading-tight">
        <p className="text-white font-semibold text-xs">{label}</p>
        <p className="text-green-300 font-bold text-sm">{count}</p>
      </div>
    </div>
  );
};

CardDeckComponent.displayName = "CardDeck";

export const CardDeck = memo(CardDeckComponent);
