# EraseAnything

Research project page for **EraseAnything: A Unified Video Eraser for Objects and Overlays**.

Open `index.html` directly, or serve this directory with `python3 -m http.server 8080`. GitHub Pages can serve the root of `main` without a build step.

The dark opening theater compares five *Natural High S4* (现在就出发4) broadcast scenes, two mask-guided object removals, and an English overlay example. Select a thumbnail, let the reel advance, or loop a single scene. Switch from synchronized panels to Wipe to drag between pixels at the same time stamp. On narrow screens the wipe opens first, with a stacked comparison one tap away. Reduced-motion preferences keep the reel paused until play is pressed.

The title backdrop highlights the recorded player-and-ball mask on a frame of the sunset football clip and reveals its matching reconstruction. The gallery contains ten further interactive comparisons and the project film has English narration and on-screen subtitles.

The results explorer covers both object benchmarks, mixed overlays overall and by duration, clean-input controls, controlled throughput, and seven ablations. Its table and ranked chart share the same data. All scores can be downloaded as CSV. Run `node scripts/export-results.mjs` after editing the score data. The qualitative viewer includes matched baseline and clean-target frames for a banner over a railing and a lamp beside a mirror. The inference viewer replays recorded sampler states and clean estimates for four Euler updates.

The inventories in `assets/headliners/`, `assets/premiere/`, `assets/featured-results/`, `assets/collection/`, `assets/showcase/`, and `assets/trajectory/` record the sources and frame selections.
