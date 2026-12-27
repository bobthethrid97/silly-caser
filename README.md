# Silly Chaser

A lightweight first-person 3D tornado-chasing prototype designed to run on school Chromebooks and other modest hardware.

## Current rough draft

- First-person camera and mouse look
- A garage starting area with a chase truck
- A small country town with houses, a shop, a barn, roads, and open space
- A simple weather transition and distant animated tornado
- Low-poly geometry, limited rain particles, no real-time shadows, and capped render resolution for performance

## Controls

- **WASD / arrow keys:** Move or drive
- **Mouse:** Look around
- **E:** Enter or leave the chase truck when nearby
- **Shift:** Walk faster
- **Esc:** Release the mouse pointer

Start the game, wait for the weather radio briefing, then get into the truck and head toward the storm.

## Run locally

```bash
npm install
npm run dev
```

## Not in this prototype yet

This is the first playable visual/gameplay draft, not the finished multiplayer game. Shared multiplayer sessions, Google sign-in, persistent player profiles, and owner/dev/mod permissions need a configured backend. Those should be added with server-side authorization rather than browser-only role checks. The existing Pocket Monster Bazaar backend should not be assumed to be connected to this repository until its project configuration and access are deliberately set up.
