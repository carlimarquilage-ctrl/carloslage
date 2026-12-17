# Carloslage

Make me website portfolio, let me know of any information you need. https://github.com/carlimarquilage-ctrl.  Summary of skinapse: We built five pieces of Skinapse feature extraction, then added a checker for comparing the color features across skin tones.

Work What we built Image conversion and NumPy Converted RGB images to CIELAB with OpenCV, rescaled the channels, and used Boolean NumPy masks to measure only skin pixels. Redness Measured how much redder a skin patch is than a clear-skin reference using the Lab a* channel. Added an alternate red-minus-green method and reduced confidence for very dark or bright patches. Pigment and skin-tone estimation Used lightness and yellowness to calculate the Individual Typology Angle (ITA), derive a raw pigment score, and estimate a Fitzpatrick type. Oiliness and skin type Estimated visible shine by counting bright, low-chroma skin pixels. Compared the T-zone with the cheeks to classify skin as oily, dry, or combination. Severity heatmap Placed severity scores on NumPy grids, smoothed them into a weighted average, and blended a green-to-red overlay onto skin pixels. The function returns both PNG bytes and the numeric grid. PR #52 Skin-tone checker Built a script that reads labeled crop pairs, runs redness and pigment measurements, and produces scores, box plots, and Fitzpatrick agreement summaries. The code was pushed in PR #60. The real Fitzpatrick17k run and interpretation are still pending. PR #60

Testing: We used pytest with small NumPy arrays and synthetic images to check channel order, masking, score behavior, and the actual pixels in the exported heatmap PNG. The latest full run reported 158 passed and 1 skipped. Ruff passed.

Where things stand: The next analysis, #34, checks whether Skinapse severity rises with expert acne grades. It needs the Stage 6 batch pipeline and the ACNE04 dataset. #39, the fairness report, builds on the skin-tone and acne analyses plus held-out human-agreement results.  Tell me of any information I need, I love snorkeling, soccer, running, anything that keeps me active. I love building a community and being able to be around people that can only help me grow.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/0646e2b7-2f3c-47ac-ad44-d0c25754ca6d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
