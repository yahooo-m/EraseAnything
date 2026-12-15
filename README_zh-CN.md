<div align="center">

<img src="assets/figures/mascot.webp" width="84" alt="EraseAnything">

# EraseAnything

### A Unified Video Eraser for Objects and Overlays

<p><a href="https://openreview.net/profile?id=~Deshui_Miao1">Deshui Miao</a><sup>1</sup> · <a href="https://openreview.net/profile?id=~Yun_Pei1">Yun Pei</a><sup>2</sup> · <a href="https://openreview.net/profile?id=~Xingsen_Huang1">Xingsen Huang</a><sup>3</sup> · <a href="https://openreview.net/profile?id=~Haijun_Zhang1">Haijun Zhang</a><sup>1,*</sup> · <a href="https://openreview.net/profile?id=~Xin_Li24">Xin Li</a><sup>4,*</sup> · <a href="https://openreview.net/profile?id=~Ming-Hsuan_Yang1">Ming-Hsuan Yang</a><sup>5</sup></p>
<p><sup>1</sup> 哈尔滨工业大学（深圳） · <sup>2</sup> 中山大学深圳校区 · <sup>3</sup> 海南大学<br>
<sup>4</sup> 鹏城实验室 · <sup>5</sup> 加州大学默塞德分校</p>

<p><sup>*</sup> 通讯作者</p>

<p>
  <a href="https://arxiv.org/abs/2612.20776"><img alt="arXiv 论文" src="https://img.shields.io/badge/arXiv-2612.20776-b31b1b"></a>
  <a href="https://yahooo-m.github.io/EraseAnything/"><img alt="项目主页与交互演示" src="https://img.shields.io/badge/Project_page-Demos-127763"></a>
  <a href="https://huggingface.co/papers/2612.20776"><img alt="Hugging Face Daily Papers" src="https://img.shields.io/badge/Hugging_Face-Daily_Papers-ffce52"></a>
  <a href="assets/results.csv"><img alt="评测结果 CSV" src="https://img.shields.io/badge/Results-CSV-4560a4"></a>
</p>

<a href="README.md">English</a> · <strong>简体中文</strong>

</div>

**EraseAnything** 用同一个视频模型，经过四步生成完成物体和覆盖层擦除。用掩码选中行人，模型还能去掉掩码外的影子。要去掉字幕，只需给出文字指令，模型会自行定位。

<p align="center">
  <a href="https://yahooo-m.github.io/EraseAnything/#demo"><img src="assets/readme/teaser.webp" width="800" alt="六组物体移除与多语种覆盖层擦除的前后对照"></a>
</p>
<p align="center">
  <a href="https://yahooo-m.github.io/EraseAnything/#demo">交互式对比</a> · <a href="https://yahooo-m.github.io/EraseAnything/assets/film/promo.mp4">宣传片</a> · <a href="https://yahooo-m.github.io/EraseAnything/assets/film/research-film.mp4">英文解说视频</a> · <a href="https://yahooo-m.github.io/EraseAnything/#results">分任务结果</a>
</p>

## 发布计划

- [x] [论文](https://arxiv.org/abs/2612.20776)、[项目主页](https://yahooo-m.github.io/EraseAnything/)和视频对比
- [x] [评测与消融结果](assets/results.csv)
- [ ] 研究代码与环境配置说明
- [ ] 掩码引导的物体移除和指令引导的覆盖层擦除示例

## 方法

选择信号告诉模型要去掉什么，配对的干净视频则揭示哪些区域需要改变。训练时，模型对阴影、倒影等关联变化赋予更高权重，并通过辅助占据预测头学习定位覆盖层。

非对称注意力让重建分支读取原视频和选择条件，同时保持两个条件分支独立于不断更新的预测。训练时，梯度贯穿推理所用的四次欧拉更新，让最终重建误差也能指导前几步预测。

<img src="assets/figures/method.webp" width="900" alt="条件分支、四步欧拉更新与训练监督">

[跨帧定位可视化](assets/figures/occupancy-early.webp) · [四步重建过程](assets/figures/sampling.webp)

## EraseKeep-Bench

每段背景视频对应六种变体，分别为字幕、台标、水印、横幅、混合覆盖层和无覆盖层的干净对照。200 段背景共生成 1,200 个样本，覆盖九种语言。精确的覆盖区域掩码可以分别衡量遮挡处的恢复质量与其余区域的背景保持能力，干净对照则用来检查模型在没有擦除目标时是否会误改画面。

[查看评测集构建过程](https://yahooo-m.github.io/EraseAnything/#benchmark)

## 主要结果

物体移除报告整帧 PSNR，混合覆盖层擦除报告编辑区域 PSNR。分数和提升量的单位均为 dB。

| 评测 | 指标 | 基线方法 | EraseAnything |
| --- | ---: | ---: | ---: |
| ROSE | PSNR ↑ | EffectErase · 32.16 | **34.31**（↑2.15） |
| VOR-Eval | PSNR ↑ | EffectErase · 23.75 | **25.64**（↑1.89） |
| EraseKeep-Bench · 全部混合覆盖层 | Edit PSNR ↑ | ProPainter · 26.18 | **29.92**（↑3.74） |
| EraseKeep-Bench · 短视频 | Edit PSNR ↑ | ProPainter · 26.52 | **30.32**（↑3.80） |
| EraseKeep-Bench · 长视频 | Edit PSNR ↑ | ProPainter · 23.20 | **26.51**（↑3.31） |

<details>
<summary><strong>物体移除 · ROSE 与 VOR-Eval</strong></summary>

预印本表 1 比较了 ROSE 的 60 段视频和 VOR-Eval 的 43 段视频。未标记行使用完整序列，† 和 ‡ 分别表示 EffectErase 和 SVOR 论文报告的结果。

| 方法 | ROSE PSNR ↑ | ROSE FVD ↓ | VOR-Eval PSNR ↑ | VOR-Eval FVD ↓ |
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
<summary><strong>混合覆盖层 · 200 段视频</strong></summary>

Edit PSNR 衡量覆盖区域内的恢复质量，Keep MAE 衡量覆盖区域外的背景误差。短视频和长视频分组分别包含 180 和 20 段。

| 方法 | 全部 · Edit PSNR ↑ | 短视频 ↑ | 长视频 ↑ | Keep MAE (×100) ↓ |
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
<summary><strong>单一覆盖层任务 · Edit PSNR（dB）↑</strong></summary>

与预印本表 4 一致，每个数值为该方法已完成的源视频组均值。

| 方法 | 字幕 | Logo | 水印 | 横幅 |
| --- | ---: | ---: | ---: | ---: |
| Lucy-Edit 1.1 | 8.58 | 10.78 | 14.81 | 11.28 |
| CLEAR | 20.05 | 13.16 | 20.37 | 16.89 |
| Kiwi-Instruct | 17.83 | 22.43 | 21.00 | 23.08 |
| MiniMax-Remover | 25.29 | 30.19 | 27.70 | 32.39 |
| DiffuEraser | 26.42 | 31.58 | 28.97 | 34.34 |
| ProPainter | 25.90 | 33.55 | 28.99 | 34.02 |
| EraseAnything | **29.98** | **35.78** | **33.79** | **34.90** |

</details>

[查看全部指标、对照与消融结果（CSV）](assets/results.csv)

## 引用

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
