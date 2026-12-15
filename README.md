<div align="center">

<img src="assets/figures/mascot.webp" width="84" alt="EraseAnything">

# EraseAnything

### A Unified Video Eraser for Objects and Overlays

<p><a href="https://openreview.net/profile?id=~Deshui_Miao1">Deshui Miao</a><sup>1</sup> · <a href="https://openreview.net/profile?id=~Yun_Pei1">Yun Pei</a><sup>2</sup> · <a href="https://openreview.net/profile?id=~Xingsen_Huang1">Xingsen Huang</a><sup>3</sup> · <a href="https://openreview.net/profile?id=~Haijun_Zhang1">Haijun Zhang</a><sup>1,*</sup> · <a href="https://openreview.net/profile?id=~Xin_Li24">Xin Li</a><sup>4,*</sup> · <a href="https://openreview.net/profile?id=~Ming-Hsuan_Yang1">Ming-Hsuan Yang</a><sup>5</sup></p>
<p><sup>1</sup> Harbin Institute of Technology, Shenzhen · <sup>2</sup> Sun Yat-sen University, Shenzhen Campus · <sup>3</sup> Hainan University<br>
<sup>4</sup> Pengcheng Laboratory · <sup>5</sup> University of California, Merced</p>

<p><sup>*</sup> Corresponding authors</p>

<p>
  <a href="https://arxiv.org/abs/2612.20776"><img alt="Paper on arXiv" src="https://img.shields.io/badge/arXiv-2612.20776-b31b1b"></a>
  <a href="https://yahooo-m.github.io/EraseAnything/"><img alt="Project page and interactive demos" src="https://img.shields.io/badge/Project_page-Demos-127763"></a>
  <a href="https://huggingface.co/papers/2612.20776"><img alt="Hugging Face Daily Papers" src="https://img.shields.io/badge/Hugging_Face-Daily_Papers-ffce52"></a>
  <a href="assets/results.csv"><img alt="Benchmark results in CSV" src="https://img.shields.io/badge/Results-CSV-4560a4"></a>
</p>

<strong>English</strong> · <a href="README_zh-CN.md">简体中文</a>

</div>

**EraseAnything** removes objects and overlays with one video model in four generation steps. Select a pedestrian with a mask and the model can also erase the shadow outside it. Ask it to remove subtitles and it finds the text without a box or mask.

<p align="center">
  <a href="https://yahooo-m.github.io/EraseAnything/#demo"><img src="assets/readme/teaser.webp" width="800" alt="Six before-and-after clips showing object removal and multilingual overlay removal"></a>
</p>
<p align="center">
  <a href="https://yahooo-m.github.io/EraseAnything/#demo">Interactive comparisons</a> · <a href="https://yahooo-m.github.io/EraseAnything/assets/film/promo.mp4">Trailer</a> · <a href="https://yahooo-m.github.io/EraseAnything/assets/film/research-film.mp4">Narrated walkthrough</a> · <a href="https://yahooo-m.github.io/EraseAnything/#results">Results by task</a>
</p>

## Release plan

- [x] [Paper](https://arxiv.org/abs/2612.20776), [project page](https://yahooo-m.github.io/EraseAnything/) and video comparisons
- [x] [Benchmark results and ablations](assets/results.csv)
- [ ] Research code and setup instructions
- [ ] Usage examples for mask-guided object removal and instruction-based overlay removal

## How it works

The cue selects a target. Paired clean videos reveal the full extent of the edit, including shadows and reflections. During training, the model gives extra weight to these changes and learns to locate overlays through an auxiliary occupancy head.

Asymmetric attention lets the reconstruction stream read the source and selection while keeping both independent of the evolving prediction. Training connects all four Euler updates so the final reconstruction error also guides the earlier steps.

<img src="assets/figures/method.webp" width="900" alt="Conditioning streams, four Euler updates and training supervision">

[Localization across frames](assets/figures/occupancy-early.webp) · [Four-step reconstruction](assets/figures/sampling.webp)

## EraseKeep-Bench

Each of 200 background videos has six variants covering subtitles, logos, watermarks, banners, mixed overlays and a clean control. These 1,200 clips span nine languages. Exact overlay masks separate the quality of the recovered pixels from changes to the surrounding scene. The clean controls test whether the model alters a video when there is nothing to erase.

[Explore benchmark construction](https://yahooo-m.github.io/EraseAnything/#benchmark)

## Performance at a glance

Object removal uses full-frame PSNR. Mixed-overlay removal uses PSNR within the edit region. Scores and gains are in dB.

| Evaluation | Metric | Baseline | EraseAnything |
| --- | ---: | ---: | ---: |
| ROSE | PSNR ↑ | EffectErase · 32.16 | **34.31** (↑2.15) |
| VOR-Eval | PSNR ↑ | EffectErase · 23.75 | **25.64** (↑1.89) |
| EraseKeep-Bench · all mixed | Edit PSNR ↑ | ProPainter · 26.18 | **29.92** (↑3.74) |
| EraseKeep-Bench · short | Edit PSNR ↑ | ProPainter · 26.52 | **30.32** (↑3.80) |
| EraseKeep-Bench · long | Edit PSNR ↑ | ProPainter · 23.20 | **26.51** (↑3.31) |

<details>
<summary><strong>Object removal · ROSE and VOR-Eval</strong></summary>

Preprint Table 1 compares 60 ROSE and 43 VOR-Eval videos. Unmarked rows use full sequences. † and ‡ denote scores reported in EffectErase and SVOR, respectively.

| Method | ROSE PSNR ↑ | ROSE FVD ↓ | VOR-Eval PSNR ↑ | VOR-Eval FVD ↓ |
| --- | ---: | ---: | ---: | ---: |
| VACE (1.3B) | 20.79 | 246.62 | 17.76 | 712.58 |
| MiniMax-Remover | 26.92 | 143.98 | 21.50 | 470.18 |
| ProPainter† | 27.20 | 171.02 | 21.98 | 589.01 |
| OmniPaint† | 27.57 | 809.65 | 21.51 | 1439.87 |
| DiffuEraser | 27.60 | 166.50 | 21.70 | 499.86 |
| ObjectClear† | 29.54 | 742.83 | 22.58 | 1391.86 |
| ROSE† | 31.12 | 72.18 | 22.97 | 383.08 |
| SVOR‡ | 31.47 | — | — | — |
| EffectErase† | 32.16 | **55.58** | 23.75 | 342.87 |
| EraseAnything | **34.31** | 94.04 | **25.64** | **272.75** |

</details>

<details>
<summary><strong>Mixed overlays · 200 videos</strong></summary>

Edit PSNR measures recovery under the overlay. Keep MAE measures background error outside the overlay. The short and long partitions contain 180 and 20 clips respectively.

| Method | All · Edit PSNR ↑ | Short ↑ | Long ↑ | Keep MAE (×100) ↓ |
| --- | ---: | ---: | ---: | ---: |
| Lucy-Edit 1.1 | 9.66 | 9.65 | 9.70 | 3.18 |
| CLEAR | 14.30 | 14.13 | 15.86 | 6.91 |
| Kiwi-Instruct | 15.86 | 16.16 | 13.33 | 6.34 |
| MiniMax-Remover | 25.05 | 25.50 | 21.21 | 0.98 |
| DiffuEraser | 25.78 | 26.35 | 20.94 | 1.20 |
| ProPainter | 26.18 | 26.52 | 23.20 | 1.06 |
| EraseAnything | **29.92** | **30.32** | **26.51** | **0.75** |

</details>

<details>
<summary><strong>Individual overlay tasks · Edit PSNR (dB) ↑</strong></summary>

Table 4 reports the mean over the source groups each method completed.

| Method | Subtitle | Logo | Watermark | Banner |
| --- | ---: | ---: | ---: | ---: |
| Lucy-Edit 1.1 | 8.58 | 10.78 | 14.81 | 11.28 |
| CLEAR | 20.05 | 13.16 | 20.37 | 16.89 |
| Kiwi-Instruct | 17.83 | 22.43 | 21.00 | 23.08 |
| MiniMax-Remover | 25.29 | 30.19 | 27.70 | 32.39 |
| DiffuEraser | 26.42 | 31.58 | 28.97 | 34.34 |
| ProPainter | 25.90 | 33.55 | 28.99 | 34.02 |
| EraseAnything | **29.98** | **35.78** | **33.79** | **34.90** |

</details>

[Browse all metrics, controls and ablations (CSV)](assets/results.csv)

## Citation

```bibtex
@misc{miao2026eraseanything,
  title         = {EraseAnything: A Unified Video Eraser for Objects and Overlays},
  author        = {Miao, Deshui and Pei, Yun and Huang, Xingsen and
                   Zhang, Haijun and Li, Xin and Yang, Ming-Hsuan},
  year          = {2026},
  eprint        = {2612.20776},
  archivePrefix = {arXiv},
  primaryClass  = {cs.CV},
  url           = {https://arxiv.org/abs/2612.20776}
}
```
