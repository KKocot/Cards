# Card Game Components

Komponenty UI dla gry karcianej "Wojna" (War).

## Komponenty

### PlayingCard

Komponent karty do gry z realistycznym wyglądem.

**Props:**
- `card?: Card` - Obiekt karty z wartością, kolorem i rangą
- `face_down?: boolean` - Czy karta ma być odwrócona tyłem (domyślnie: false)

**Stany:**
- Karta face-up: Pokazuje wartość i kolor
- Karta face-down: Pokazuje rewers z niebieskim wzorem
- Placeholder: Pusta ramka (gdy card = undefined)

**Kolory:**
- Czerwony: ♥︎ (hearts), ♦︎ (diamonds)
- Czarny: ♠︎ (spades), ♣︎ (clubs)

**Animacje:**
- Flip-in animation przy pojawieniu się
- Hover: scale-up + shadow
- Transition 150ms

---

### CardDeck

Komponent stosu kart z efektem głębi.

**Props:**
- `count: number` - Liczba kart w talii
- `label: string` - Etykieta (np. "Deck", "Won")

**Funkcje:**
- Wizualny efekt stosu (3 przesunięte karty)
- Wyświetla liczbę kart
- Empty state gdy count = 0

---

### GameButton

Przycisk akcji gry z efektami hover/active.

**Props:**
- `children: ReactNode` - Zawartość przycisku
- `onClick: () => void` - Callback kliknięcia
- `variant?: "primary" | "secondary"` - Wariant koloru (domyślnie: primary)
- `disabled?: boolean` - Czy przycisk jest wyłączony (domyślnie: false)

**Warianty:**
- `primary`: Zielony (Start, Play Again)
- `secondary`: Niebieski (Play Round)

**Efekty:**
- Hover: scale-up + shadow-xl
- Active: scale-down + shadow-md
- Focus: ring z opacity
- Disabled: opacity 50%, no hover

---

### GameResult

Komponent wyświetlania wyniku rundy/gry z kolorowym komunikatem.

**Props:**
- `result: string` - Tekst wyniku
- `game_status: GameStatus` - Status gry

**Kolory:**
- Zielony: "Player wins" (wygrana gracza)
- Czerwony: "NPC wins" (przegrana gracza)
- Żółty: "Draw", "War" (remis)
- Szary: "Tie" (równy wynik końcowy)
- Biały: Neutralne komunikaty

**Animacje:**
- Slide-up animation przy pojawieniu się
- Transition 300ms

---

## Style i animacje

### Tailwind CSS 4

Wszystkie komponenty używają Tailwind inline classes.

### Niestandardowe animacje (index.css)

```css
@keyframes flip-in    /* Karta pojawia się z obrotu */
@keyframes slide-up   /* Element wsuwa się od dołu */
@keyframes pulse-glow /* Pulsująca poświata (niewykorzystana) */
```

Utility classes:
- `.animate-flip-in` - PlayingCard
- `.animate-slide-up` - GameResult
- `.animate-pulse-glow` - Dostępne do użycia

---

## Layout (App.tsx)

```
┌─────────────────────────────────────┐
│          Game Title                 │
├─────────────────────────────────────┤
│  NPC Area (Top)                     │
│  [Deck] [Card on table] [Won]      │
├─────────────────────────────────────┤
│  Center Controls                    │
│  - Result message                   │
│  - Draw pile indicator (WAR)        │
│  - Action button                    │
│  - Status hints                     │
├─────────────────────────────────────┤
│  Player Area (Bottom)               │
│  [Deck] [Card on table] [Won]      │
└─────────────────────────────────────┘
```

---

## Responsywność

- Mobile-first design
- Breakpoints: Tailwind domyślne (sm, md, lg, xl)
- Flex-wrap dla małych ekranów
- Padding adaptacyjny (p-4 → p-6 → p-8)

---

## Dostępność

- Semantic HTML
- Focus states (ring-4)
- Disabled states
- Hover feedback
- Color contrast (WCAG AA)

---

## Development

```bash
# Dev server
npm run dev

# Build
npm run build

# Type check
npm run type-check
```
