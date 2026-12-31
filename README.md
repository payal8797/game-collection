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
