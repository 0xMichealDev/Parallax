# PARALLAX dashboard refresh — v266

The dashboard puts token lookup and Market Radar together, with illustrated shortcuts to Terminal, Wallet Watch, Project Atlas and Earthbound PvP.

This v266 snapshot corresponds to native source commit `be42556a0c455a5a763118c5dc6c5c2fc5450002`.

Quick launch sits beneath a panoramic view of sunrise from orbit. Visitors can open the official Solana $PRLX token in Terminal directly from the lookup panel. The layout adapts to smaller screens and retains all ten panel keys so saved layouts continue to work. The homepage is unchanged.

The deployment package omits six unused PNG source images from the earlier globe artwork. The source repository retains the originals, and the site still serves their WebP versions.

## Verification

The production build and 47 native tests passed. Preview checks covered desktop, simulated phone and tablet layouts, tour playback, invalid addresses, panel customization and market tabs before the final CSS adjustments. The preview could not retrieve live pool data.

Run `npm run check:dashboard-refresh` to verify the exported dashboard controls, links, illustrations and panel keys. Run `npm run check` for the complete public test suite.

[Open the dashboard](https://parallaxlaunch.live/?view=dashboard) · [View the exact source snapshot](../../platform-updates/dashboard-refresh-2026-12-27/)
