import type { Card } from "@/types/game";

/**
 * Card values in ascending rank order
 */
export const CARD_VALUES = [
  "A",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "J",
  "Q",
  "K",
] as const;

/**
 * Card suits
 */
export const CARD_SUITS = ["♠︎", "♥︎", "♣︎", "♦︎"] as const;

/**
 * Creates a standard 52-card deck
 */
export function create_deck(): Card[] {
  const deck: Card[] = [];

  for (let suit_index = 0; suit_index < CARD_SUITS.length; suit_index++) {
    for (let value_index = 0; value_index < CARD_VALUES.length; value_index++) {
      const card: Card = {
        rank: value_index,
        value: CARD_VALUES[value_index],
        suit: CARD_SUITS[suit_index],
      };
      deck.push(card);
    }
  }

  return deck;
}

/**
 * Shuffles a deck using Fisher-Yates algorithm
 */
export function shuffle_deck(deck: Card[]): Card[] {
  const temp = [...deck];
  let current_index = temp.length;
  let random_index: number;

  while (current_index !== 0) {
    random_index = Math.floor(Math.random() * current_index);
    current_index--;
    [temp[current_index], temp[random_index]] = [
      temp[random_index],
      temp[current_index],
    ];
  }

  return temp;
}
