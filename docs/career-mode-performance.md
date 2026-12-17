# Career Mode performance check

Compared commit `1374116` with the optimized local production build. Both builds used
`VERCEL=1 npm run build` and the local Vercel handler and static files. Headless
Chromium ran WebGL2 via SwiftShader at device pixel ratio 1. These measurements
describe software rendering. Physical GPU, phone, and thermal behavior remain unverified.

| Measurement | Before | After |
| --- | ---: | ---: |
| Desktop menu FPS | 2.2 | 15.0 |
| Desktop movement FPS | 2.4 | 15.2 |
| Desktop movement 95th percentile frame time | 566.7 ms | 83.3 ms |
| Desktop movement triangles per frame, including shadow passes | 293,127 | 114,576 |
| Desktop movement draw calls per frame | 60.2 | 34.3 |
| Desktop My Roots FPS | 4.1 | 16.8 |
| Compact menu FPS, median of three runs | 10.9 | 19.7 |
| Compact movement FPS, median of three runs | 14.2 | 20.4 |
| Compact movement 95th percentile frame time, median of three runs | 133.3 ms | 66.8 ms |
| Compact My Roots FPS, median of three runs | 15.8 | 24.0 |
| One second sprint at 15 FPS | 4.135 m | 5.500 m |
| One second sprint at 60 FPS | 5.548 m | 5.500 m |
| Follow lag after one second of sprinting at 60 FPS | 1.262 m | 0.551 m |

## Method and limits

- Use a 1024 × 600 desktop viewport or 640 × 600 compact viewport. After
  `[data-scene-ready="1"]`, wait 16 animation frames and measure 24 menu frames.
  Start play and wait 14 frames. Hold W for 30 frames, adding Shift after 10
  and D after 20. Release all keys, open My Roots, wait 15 frames and measure 24.
- Measure frame intervals with requestAnimationFrame. Count WebGL draws and
  triangle submissions including instance counts. Frame-based inputs cover
  different distances when FPS changes. Use the separate fixed-duration tests
  in `npm test` for movement comparisons.
- Desktop figures use one matched run per build. Compact My Roots ranged from
  12.6 to 43.7 FPS before and 20.9 to 25.7 after. The variability precludes a
  confident speedup claim for this chapter. No sustained 60 FPS result was established.
- The desktop baseline submitted about 118,000 shadow triangles per running frame.
  Disabling multisampling in an intermediate software-rendered build raised movement
  from 5.5 to 15.4 FPS. Recognized software renderers now use the compact tier.
  Hardware desktops retain multisampling. Sustained low FPS can reduce resolution
  and switch to lighter lighting for the scene. Resolution recovers gradually.
- Before release on target hardware, repeat on an accelerated desktop and phone,
  checking turns, stopping, camera easing, shadows and chapter transitions.
