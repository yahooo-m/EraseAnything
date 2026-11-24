# EraseAnything

Project page for **EraseAnything: A Unified Video Eraser for Objects and Overlays**.

Open `index.html` or serve this directory with `python3 -m http.server 8080`. The site uses static HTML, CSS, and JavaScript.

The showcase plays matched input and result frames from one video under a synchronized comparison divider. The inference viewer replays four recorded Euler updates. Each step displays the decoded sampler state and the clean frame predicted at that update.

`assets/showcase/inventory.json` records the case sources and frame alignment. `assets/trajectory/inventory.json` records the frame, tile order, and noise levels.

For GitHub Pages, the publishing source is the root of `main`. Review the media permissions before making the site public.
