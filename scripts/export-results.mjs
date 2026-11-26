// Regenerate the downloadable score table after editing the browser datasets.
import {writeFile} from 'node:fs/promises';

globalThis.window = {};
for (const file of ['object', 'overlay', 'tasks', 'studies']) await import('../site/scripts/score-data-' + file + '.js');

const {objectEvidence, overlayEvidence, identityEvidence, speedEvidence, studyEvidence} = window;
const groups = [
  ['Object', objectEvidence],
  ['Overlay categories', window.taskEvidence],
  ['Mixed overlays', overlayEvidence],
  ['Preservation', [...window.framePreservationEvidence, ...identityEvidence]],
  ['Throughput', speedEvidence],
  ['Ablation', studyEvidence]
];
const rows = [['Group', 'Evaluation', 'Method or configuration', 'Guidance', 'Metric', 'Unit', 'Better', 'Value']];
for (const [group, datasets] of groups) {
  for (const dataset of datasets) {
    for (const row of dataset.rows) {
      dataset.metrics.forEach((metric, i) => {
        const value = row.values[i];
        const digits = row.exportDigits?.[metric.key] ?? metric.exportDigits ?? metric.digits;
        const score = value === null ? '' : value.toLocaleString('en-US', {
          minimumFractionDigits: digits,
          maximumFractionDigits: metric.exportMaxDigits ?? digits,
          useGrouping: false
        });
        rows.push([group, dataset.title, row.name, row.group || '', metric.label, metric.unit, metric.better, score]);
      });
    }
  }
}
const csv = rows.map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(',')).join('\n');
await writeFile(new URL('../assets/results.csv', import.meta.url), csv + '\n');
