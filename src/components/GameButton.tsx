import { memo, type ReactNode } from "react";

/**
 * Props for GameButton component
 */
interface GameButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
}

/**
 * Game button component with hover/active states
 * Supports primary (green) and secondary (blue) variants
 */
const GameButtonComponent = ({
  children,
  onClick,
  variant = "primary",
  disabled = false,
}: GameButtonProps) => {
  // Variant styles
  const variant_styles = {
    primary:
      "bg-green-600 hover:bg-green-500 active:bg-green-700 focus:ring-green-400",
    secondary:
      "bg-blue-600 hover:bg-blue-500 active:bg-blue-700 focus:ring-blue-400",
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        px-8 py-4 rounded-lg font-bold text-white text-lg
        transition-all duration-150
        shadow-lg hover:shadow-xl active:shadow-md
        transform hover:scale-105 active:scale-95
        focus:outline-none focus:ring-4 focus:ring-opacity-50
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
        ${variant_styles[variant]}
      `}
    >
      {children}
    </button>
  );
};

GameButtonComponent.displayName = "GameButton";

export const GameButton = memo(GameButtonComponent);
