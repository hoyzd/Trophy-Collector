# Shared aquatic route review
Review-only dependency over the physical basin branch; does not unlock or register wildlife. Reuses existing path and obstruction algorithms. Wet-only domain requires nine finite depth/height samples for the footprint, disallows shallow/dry water and new obstacles. Amphibious domains classify sampled movement land → shore → swim, retaining route validation and exact distance. Invalid saved route coordinates fail closed before length computation, with a regression for null, NaN and string coordinates.

Actual software WebGL review of authored wetland sites, Florida and Louisiana: 24m and 24.868m paths, 40 positions each, real terrain mesh ray at every position (height deviation ≤4mm), wet samples meet physical depth threshold, both have all three media. No browser errors. Screenshots show QA-only route dots, not gameplay or an approved animal model. Does not claim spontaneous shoreline animation or physical-device performance.

Reproduce with local HTTP server and Playwright via `test/phase7-aquatic-route-review.py`, optionally configure GAME_URL and CHROMIUM_BIN. Unit check `node --test test/v4-physical-aquatic-navigation.test.mjs`. 
