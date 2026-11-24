(() => {
  const root = document.querySelector('#score-explorer');
  const groupTabs = document.querySelector('#score-groups');
  const datasetMenu = document.querySelector('#score-dataset');
  const metricMenu = document.querySelector('#score-metric');
  const tableRegion = document.querySelector('#score-table');
  const chartRegion = document.querySelector('#score-chart');
  const chartBody = document.querySelector('#metric-ranking');
  const viewButtons = [...root.querySelectorAll('[data-view]')];
  const groups = [
    { id: 'object', label: 'Object removal', data: window.objectEvidence },
    { id: 'overlay', label: 'Mixed overlays', data: [...window.overlayEvidence, ...window.identityEvidence] },
    { id: 'speed', label: 'Throughput', data: window.speedEvidence },
    { id: 'studies', label: 'Ablations', data: window.studyEvidence }
  ];
  const tabs = [];
  let activeGroup = groups[0];
  let dataset;
  let view = 'table';

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function format(value, metric) {
    return value === null ? '—' : value.toLocaleString('en-US', {
      minimumFractionDigits: metric.digits, maximumFractionDigits: metric.digits, useGrouping: false
    });
  }
  function arrow(metric) { return metric.better === 'higher' ? '↑' : '↓'; }
  function fillMenu(menu, options) {
    menu.replaceChildren(...options.map(item => new Option(item.title, item.id)));
  }
  function makeTable() {
    const table = node('table');
    table.setAttribute('aria-label', dataset.title + ' results');
    const heading = table.createTHead().insertRow();
    const first = node('th', activeGroup.id === 'studies' ? 'Configuration' : 'Method');
    first.scope = 'col';
    heading.append(first);
    const winners = dataset.metrics.map((metric, i) => {
      const head = node('th', metric.label);
      head.scope = 'col';
      head.append(node('small', [metric.unit, arrow(metric)].filter(Boolean).join(' ')));
      heading.append(head);
      const values = dataset.rows.map(row => row.values[i]).filter(value => value !== null);
      if (values.length < 2) return null;
      const best = metric.better === 'higher' ? Math.max(...values) : Math.min(...values);
      return format(best, metric);
    });
    const body = table.createTBody();
    for (const item of dataset.rows) {
      const row = body.insertRow();
      if (item.ours) row.className = 'reference-row';
      const name = node('th', item.name);
      name.scope = 'row';
      if (item.group) name.append(node('small', item.group, 'cue-label'));
      row.append(name);
      item.values.forEach((value, index) => {
        const cell = row.insertCell();
        const output = format(value, dataset.metrics[index]);
        if (output === winners[index]) cell.append(node('strong', output));
        else cell.textContent = output;
      });
    }
    tableRegion.replaceChildren(table);
  }

  function makeChart() {
    const index = metricMenu.selectedIndex;
    const metric = dataset.metrics[index];
    const rows = dataset.rows.filter(row => row.values[index] !== null).slice()
      .sort((a, b) => metric.better === 'higher' ? b.values[index] - a.values[index] : a.values[index] - b.values[index]);
    const max = Math.max(...rows.map(row => row.values[index]));
    const chart = node('ol', undefined, 'ranking');
    chart.setAttribute('aria-label', dataset.title + ' by ' + metric.label);
    for (const row of rows) {
      const item = node('li');
      if (row.ours) item.className = 'reference-bar';
      const track = node('span', undefined, 'score-track');
      const bar = node('i');
      bar.style.width = (max ? 100 * row.values[index] / max : 0) + '%';
      track.append(bar);
      track.setAttribute('aria-hidden','true');
      item.append(node('span', row.name, 'score-name'), track, node('strong', format(row.values[index], metric)));
      chart.append(item);
    }
    chartBody.replaceChildren(chart);
  }
  function changeView(next) {
    view = next;
    tableRegion.hidden = view !== 'table';
    chartRegion.hidden = view !== 'chart';
    for (const button of viewButtons) button.setAttribute('aria-pressed', button.dataset.view === view);
    if (view === 'chart') makeChart();
    document.querySelector('#score-footnote').textContent = view === 'chart'
      ? 'Bars show scores from zero. The arrow gives the preferred direction.'
      : 'Bold marks the best displayed result in each comparison.';
  }
  function showDataset() {
    dataset = activeGroup.data.find(item => item.id === datasetMenu.value);
    document.querySelector('#score-context').textContent = dataset.description;
    const previousMetric = metricMenu.value;
    fillMenu(metricMenu, dataset.metrics.map(metric => ({
      id: metric.key,
      title: metric.label + ' ' + arrow(metric) + (metric.unit ? ' (' + metric.unit + ')' : '')
    })));
    if (dataset.metrics.some(metric => metric.key === previousMetric)) metricMenu.value = previousMetric;
    makeTable();
    changeView(view);
  }
  function chooseGroup(index) {
    activeGroup = groups[index];
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
    });
    document.querySelector('#score-panel').setAttribute('aria-labelledby', tabs[index].id);
    document.querySelector('#dataset-label').textContent = activeGroup.id === 'studies' ? 'Study' : 'Evaluation';
    fillMenu(datasetMenu, activeGroup.data);
    showDataset();
  }
  groups.forEach((group, index) => {
    const tab = node('button', group.label);
    tab.type = 'button';
    tab.id = 'score-tab-' + group.id;
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls','score-panel');
    tab.addEventListener('click', () => chooseGroup(index));
    tab.addEventListener('keydown', event => {
      const destinations = {ArrowLeft:(index + groups.length - 1) % groups.length, ArrowRight:(index + 1) % groups.length, Home:0, End:groups.length - 1};
      if (!Object.hasOwn(destinations,event.key)) return;
      event.preventDefault();
      const next = destinations[event.key];
      tabs[next].focus();
      chooseGroup(next);
    });
    groupTabs.append(tab);
    tabs.push(tab);
  });
  for (const button of viewButtons) button.addEventListener('click', () => changeView(button.dataset.view));
  datasetMenu.addEventListener('change', showDataset);
  metricMenu.addEventListener('change', makeChart);
  chooseGroup(0);
  root.hidden = false;
})();
