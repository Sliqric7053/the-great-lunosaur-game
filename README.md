# The Great Lunosaur

A brick breaker with a board of fiat notes, built with Angular and HTML5 Canvas. Clear the board in three lives, then replay without reloading.

- **Space**: start, resume or replay.
- **Left / Right**: move the paddle. Mouse and touch also work on the playfield.
- **Escape**: pause or resume.

This is still the original Angular 5 project. It needs a Node version compatible with its legacy Angular CLI (for example Node 8 in an isolated development environment). Run `npm install` and `npm start`; the app serves on port 3200. Do not expose the legacy development server publicly.

The game-state regression can also run without installing legacy Angular tooling: on Node 24, run `node --test test/game.test.cjs`. It covers the actual game service and component methods with a simulated canvas and animation clock, not the Angular runtime or a device.
