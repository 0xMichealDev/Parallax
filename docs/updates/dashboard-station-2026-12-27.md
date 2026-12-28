# PARALLAX interactive observatory — v269

The Orbital Observatory now lets you pick Atlas, Station or Earth on a panoramic map. The dashboard scrolls normally through the section.

This v269 snapshot corresponds to native source commit `ac34e0983bed12f7bf6e6eeb526793f853a89d09`.

The map opens on Station with Wallet Watch and Replay. Atlas leads to Project Atlas and Terminal. Earth opens the Earthbound PvP and Free Roam shortcuts. Arrow keys, Home and End select destinations, and all six links remain available if scripting is disabled. The existing Observatory shortcut, separate Watch tour dialog and ten customizable panel keys remain in place.

The new panorama was generated for PARALLAX and compressed to a WebP image. The dashboard no longer requests the scroll player or either flight video. The native source retains the retired media. This snapshot includes the unchanged public/dashboard-tour.js dependency for the tour tests.

## Verification

All 63 focused native tests and the production build passed. Browser checks covered desktop clicks, keyboard navigation and previews at 340, 390 and 575 CSS pixels. Mobile checks used simulated viewport widths. No wallet connection or transaction was needed.

Run `npm run check:dashboard-station` for the focused public checks or `npm run check` for the full suite.

[Open the dashboard](https://parallaxlaunch.live/?view=dashboard#dashboard-journey) · [View the exact source snapshot](../../platform-updates/dashboard-station-2026-12-27/)
