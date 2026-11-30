# Artistry Time Studios — Assets Drop-In Checklist

The site works out of the box with zero broken images using built-in 8-bit SVG previews.
When you are ready to display your real Google Play artwork and watch screenshots, create an `/assets/` folder in your repository root and drop in any of the files below (exact filenames):

## Flagship: 8Bit Fitness Duck Watch Face
- `assets/og-banner.png` — Social preview / Open Graph banner (recommended: your 1024×500 Feature Graphic)
- `assets/duck-feature.png` — Main catalog card cover & modal banner (1024×500 Feature Graphic)
- `assets/duck-mint.png` — Mint-Teal watch face screenshot (1:1 round PNG)
- `assets/duck-beige.png` — Sand-Beige watch face screenshot (1:1 round PNG)
- `assets/duck-white.png` — Crisp White watch face screenshot (1:1 round PNG)
- `assets/duck-aod-outline.png` — 8-Bit Pixel Outline AOD screenshot (1:1 round PNG)
- `assets/duck-aod-minimal.png` — Minimal Dark AOD screenshot (1:1 round PNG)

## Future Releases (Optional)
- `assets/upcoming-seasonal.png` — Cover for your seasonal watch face slot
- `assets/upcoming-chrono.png` — Cover for your chrono/utility watch face slot

## Before Going Live
1. Verify `CNAME` in the repo root contains only: `artistrytimestudios.com`
2. Open `js/watchfaces-data.js` and replace:
   - `supportEmail`
   - `links.playStoreDev`, `links.tiktok`, `links.instagram`
   - `playStoreUrl` on `8Bit Fitness Duck Watch Face`
3. Push to GitHub — GitHub Pages deploys automatically without any build step.