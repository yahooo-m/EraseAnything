# EraseAnything

Research project page for **EraseAnything: A Unified Video Eraser for Objects and Overlays**.

Open `index.html` directly, or serve this directory with `python3 -m http.server 8080`. GitHub Pages can serve the root of `main` without a build step.

The dark opening theater compares five *Natural High S4* (现在就出发4) broadcast scenes, two mask-guided object removals, and an English overlay example. Select a thumbnail, let the reel advance, or loop a single scene. Switch from synchronized panels to Wipe to drag between pixels at the same time stamp. On narrow screens the wipe opens first, with a stacked comparison one tap away. Reduced-motion preferences keep the reel paused until play is pressed.

The opening film loops three moving comparisons, with an edit description and an original-to-result wipe synchronized to each shot. The football selection is the recorded mask. Gallery previews play as they enter the viewport. The four-step viewer cycles through recorded states, and the method figure highlights the relevant module in turn. The header motion control pauses automatic playback. The project film has English narration and on-screen subtitles.

The results explorer opens with an animated tour of object removal, subtitles, logos, watermarks, banners, mixed overlays and background preservation. It also includes throughput and seven ablations. Select a task, metric or table to hold the comparison. Charts and tables share the same measurements. The four individual overlay categories and the full-frame preservation breakdown follow the supplement’s method order because the evaluated source groups vary by method. All scores can be downloaded as CSV. Run `node scripts/export-results.mjs` after editing the score data. Seven task previews pair the original and prediction for objects, subtitles, logos, watermarks, banners, mixed overlays and clean inputs. The qualitative viewer includes matched baseline and clean-target frames for a banner over a railing and a lamp beside a mirror. The inference viewer replays recorded sampler states and clean estimates for four Euler updates.

The inventories in `assets/task-previews/`, `assets/hero-motion/`, `assets/headliners/`, `assets/premiere/`, `assets/featured-results/`, `assets/collection/`, `assets/showcase/`, and `assets/trajectory/` record the sources and frame selections.
