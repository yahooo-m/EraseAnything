# EraseAnything

Research project page for **EraseAnything: A Unified Video Eraser for Objects and Overlays**.

Open `index.html` directly, or serve this directory with `python3 -m http.server 8080`. GitHub Pages can serve the root of `main` without a build step.

The opening feature shows one continuous dialogue at the pool in *Natural High S4* (现在就出发4). It compares the original and reconstruction on one timeline, side by side on desktop and stacked on mobile. The 56-frame excerpt plays once and can be scrubbed or replayed. The examples gallery offers ten more interactive comparisons. The five-minute project film has English narration and on-screen subtitles.

The results explorer covers both object benchmarks, mixed overlays overall and by duration, clean-input controls, controlled throughput, and seven ablations. Its table and ranked chart share the same data. All scores can be downloaded as CSV. Run `node scripts/export-results.mjs` after editing the score data. The qualitative viewer includes matched baseline and clean-target frames for a banner over a railing and a lamp beside a mirror. The inference viewer replays recorded sampler states and clean estimates for four Euler updates.

The inventories in `assets/premiere/`, `assets/collection/`, `assets/showcase/`, and `assets/trajectory/` record the sources and frame selections.
