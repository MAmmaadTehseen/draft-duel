# Task 10: hero art and booth polish

Read `docs/DESIGN.md` ("Setting and look"). Work in small steps and look at the result in a browser after each one.

- **Portraits, `src/ui/portraits.ts`:** one SVG per hero, built from a few flat shapes and recognisable by outline alone at 120 px.
  Follow the names: Chai Comet is a tea glass with a steam tail, Patang Pip carries a kite, Tukka Tuk is a three-wheeled cart,
  Moth Marjan is a moth, Samovar Sid is a round samovar, Gusty Gul has a scarf full of wind, Boomla is a big drum with legs,
  Firefly Fizz is a jar of sparks, Auntie Ironlid holds a pot lid as a shield, Chacha Chhatri hides behind an umbrella,
  Tabla Tortoise has drums for a shell, Wick Warden is a tall lamp post in a coat.
- **Background:** the night market skyline with a few lamps that glow slowly.
- **Booth:** F toggles full screen. The mouse pointer hides after two seconds. No text selection, no context menu.
- **Checks:** 1280x720, 1920x1080 and 3840x2160 with no clipping. Reduced motion. No console errors in a full loop.
  An hour in attract mode must not grow memory: remove old nodes and listeners.

Done when every test passes and your final answer says, for each check above, what you actually saw or that you could not check it.
