# PARALLAX Obsidian dashboard — v267

Obsidian Black and titanium-gray surfaces replace the navy dashboard palette, with silver controls and restrained violet accents.

This v267 snapshot corresponds to native source commit `9ae2724e37fde2ed6148ce7a8e1995f27fd36f56`.

The dashboard retains the orbital hero, quick-launch artwork, navigation, all saved panel keys and existing wallet and data integrations. The stylesheet remains dashboard-scoped; other routes are unchanged. The deployment artifact retains the served WebP globe artwork; unused duplicate PNGs remain in source.

## Verification

The production build and all 47 native tests passed. Browser preview checks covered the desktop layout and widths of 340, 390 and 575 CSS pixels, the mobile customization dialog, saving compact density with a pinned panel and hidden panel, and restoring defaults. The market feed was unavailable in both preview and the production smoke check; no real wallet was connected or transaction performed. Run `npm run check:dashboard-obsidian` for the focused palette and asset-version verification and `npm run check` for the public suite.

[Open the dashboard](https://parallaxlaunch.live/?view=dashboard) · [View the exact source snapshot](../../platform-updates/dashboard-obsidian-2026-12-27/)
