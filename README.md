# Game Collection

Browser games to play solo or with a friend: https://games-collection.netlify.app

## Run it

Needs Node 24 (or 22.22.2+).

```
npm install
npm start        # http://localhost:3000
npm test
npm run lint
npm run build    # output goes to build/
```

## Add a game

1. Create a folder in `src/games/` with:
   - `logic.ts`: the rules as plain functions, with no React, so bots and online play can use them
   - a component that takes `{ setup }` and draws the board
   - `game.tsx`: title, cover, rules, supported modes and setup options
2. Add it to the list in `src/games/registry.ts`.

The home page, address, setup screen, rules popup and Restart button come from that definition.

## Two players or a group

- Two-player games have an `engine.ts` for `useTurnGame`.
- Games for more people set `seats` in `game.tsx`. Turn-based ones use `useGroupGame`. Take all luck from the seed it gives you (see `random.ts`), so every device sees the same dice and cards.
- Every move is a single number below 1,000.

## Online play

Online games use Firebase. `database.rules.json` decides who can read and write what. Changing the file isn't enough: paste it into Firebase console → Realtime Database → Rules and press Publish.
