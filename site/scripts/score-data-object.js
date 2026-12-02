// Preprint Table 1 (preprint-camera-ready/main.tex).
// Regional MAE and throughput: preprint-camera-ready/experiment-results.tex.
(() => {
  const qualityMetrics = [
    { key: 'psnr', label: 'PSNR', unit: 'dB', better: 'higher', digits: 2 },
    { key: 'ssim', label: 'SSIM', unit: '×100', better: 'higher', digits: 2 },
    { key: 'lpips', label: 'LPIPS', unit: '×100', better: 'lower', digits: 2 },
    { key: 'fvd', label: 'FVD', unit: '', better: 'lower', digits: 2 }
  ];
  const regionalMetrics = [
    { key: 'object-mae', label: 'Object MAE', unit: '×100', better: 'lower', digits: 2 },
    { key: 'outside-mae', label: 'Outside-change MAE', unit: '×100', better: 'lower', digits: 2 },
    { key: 'background-mae', label: 'Background MAE', unit: '×100', better: 'lower', digits: 2 }
  ];
  window.objectEvidence = [
    {
      id: 'rose-full', title: 'ROSE',
      description: 'Table 1 compares 60 ROSE videos and includes published scores from EffectErase and SVOR. EraseAnything leads on PSNR and SSIM, with a 2.15 dB PSNR gain over EffectErase.',
      metrics: qualityMetrics,
      showPsnrGain: true,
      rows: [
        { name: 'VACE (1.3B)', values: [20.79, 73.25, 16.42, 246.62] },
        { name: 'MiniMax', values: [26.92, 91.28, 10.28, 143.98] },
        { name: 'ProPainter', values: [27.20, 91.50, 9.50, 171.02] },
        { name: 'OmniPaint', values: [27.57, 91.00, 8.50, 809.65] },
        { name: 'DiffuEraser', values: [27.60, 92.09, 9.33, 166.50] },
        { name: 'ObjectClear', values: [29.54, 92.00, 7.60, 742.83] },
        { name: 'ROSE', values: [31.12, 91.70, 7.70, 72.18] },
        { name: 'SVOR', values: [31.47, 93.35, 4.51, null] },
        { name: 'EffectErase', values: [32.16, 94.80, 3.90, 55.58] },
        { name: 'EraseAnything', ours: true, values: [34.31, 95.02, 5.53, 94.04] }
      ]
    },
    {
      id: 'vor-full', title: 'VOR-Eval',
      description: 'Table 1 compares 43 VOR-Eval videos and includes published scores from EffectErase. EraseAnything leads on PSNR, SSIM and FVD, with a 1.89 dB PSNR gain over EffectErase.',
      metrics: qualityMetrics,
      showPsnrGain: true,
      rows: [
        { name: 'VACE (1.3B)', values: [17.76, 58.10, 30.24, 712.58] },
        { name: 'MiniMax', values: [21.50, 77.45, 25.69, 470.18] },
        { name: 'ProPainter', values: [21.98, 80.00, 22.50, 589.01] },
        { name: 'OmniPaint', values: [21.51, 78.10, 20.10, 1439.87] },
        { name: 'DiffuEraser', values: [21.70, 78.85, 24.08, 499.86] },
        { name: 'ObjectClear', values: [22.58, 78.70, 19.00, 1391.86] },
        { name: 'ROSE', values: [22.97, 79.20, 20.30, 383.08] },
        { name: 'SVOR', values: [null, null, null, null] },
        { name: 'EffectErase', values: [23.75, 80.60, 17.00, 342.87] },
        { name: 'EraseAnything', ours: true, values: [25.64, 80.78, 21.27, 272.75] }
      ]
    },
    {
      id: 'rose-regional', title: 'ROSE · regional MAE',
      description: '60 full videos scored at 1024 × 576. Outside-change MAE measures paired changes beyond the object mask.',
      metrics: regionalMetrics,
      rows: [
        { name: 'Unchanged input', values: [22.76, 12.99, 0.78] },
        { name: 'EraseAnything', ours: true, values: [3.65, 2.86, 1.17] }
      ]
    },
    {
      id: 'vor-regional', title: 'VOR-Eval · regional MAE',
      description: '43 full videos scored at 1024 × 576. Outside-change MAE measures paired changes beyond the object mask.',
      metrics: regionalMetrics,
      rows: [
        { name: 'Unchanged input', values: [29.50, 10.32, 1.89] },
        { name: 'EraseAnything', ours: true, values: [6.78, 6.61, 2.17] }
      ]
    }
  ];

  const speedMetrics = [
    { key: 'fps', label: 'Throughput', unit: 'FPS', better: 'higher', digits: 3 },
    { key: 'latency', label: 'Time per frame', unit: 'ms', better: 'lower', digits: 2 }
  ];
  const speedProtocol = 'One 240-frame clip at 832 × 480 on an A100 80 GB, batch size one. The supplement reports the median of three runs after warm-up. Timing covers conditioning, sampling and VAE encoding and decoding. Methods that require masks use supplied masks. Timing excludes detection, model loading and video I/O.';
  window.speedEvidence = [
    {
      id: 'object-speed',
      title: 'Object throughput',
      description: speedProtocol,
      metrics: speedMetrics,
      rows: [
        { name: 'ROSE', values: [0.441, 2267.57] },
        { name: 'EffectErase', values: [0.565, 1769.91] },
        { name: 'MiniMax-Remover', values: [1.872, 534.19] },
        { name: 'EraseAnything', ours: true, values: [3.692, 270.86] }
      ]
    },
    {
      id: 'overlay-speed',
      title: 'Overlay throughput',
      description: speedProtocol,
      metrics: speedMetrics,
      rows: [
        { name: 'Lucy-Edit 1.1', values: [0.446, 2242.15] },
        { name: 'Kiwi-Edit Instruct', values: [1.621, 616.90] },
        { name: 'DiffuEraser', values: [2.358, 424.09] },
        { name: 'CLEAR', values: [2.572, 388.80] },
        { name: 'MiniMax-Remover', values: [2.707, 369.41] },
        { name: 'ProPainter', values: [3.670, 272.48] },
        { name: 'EraseAnything', ours: true, values: [3.998, 250.13] }
      ]
    }
  ];
})();
