# PARALLAX dashboard cleanup — v268

The dashboard replaces the unavailable Market Radar widget with a wider Token lookup panel and keeps the $PRLX shortcut alongside it.

This v268 snapshot corresponds to native source commit `4bb55f9bb607d86c963ee7e7dda5ebb7cc048ac4`.

The dashboard no longer requests Trending or New pools. The underlying market service and Terminal are unchanged. Planet design comparisons disappear when Premium Worlds is hidden and return when it is shown. The Customize sign-in link now requests a return to the dashboard. All ten saved panel keys and the existing wallet links remain in place.

This snapshot includes the unchanged public/home-market.js dependency for the lookup and polling tests.

## Verification

All 59 focused native tests and the production build passed. Browser checks covered desktop and 340, 390 and 575 pixel layouts, invalid token input, hiding and restoring Premium Worlds, and opening a gallery comparison. The sign-in destination was inspected without authenticating. No wallet transaction was performed.

Run `npm run check:dashboard-cleanup` for the focused public checks or `npm run check` for the full suite.

[Open the dashboard](https://parallaxlaunch.live/?view=dashboard) · [View the exact source snapshot](../../platform-updates/dashboard-cleanup-2026-12-27/)
