(() => {
  const explorer = document.querySelector("#score-explorer");
  if (!explorer) return;

  const tabs = [...explorer.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const min = 20;
  const max = 36;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function buildChart(panel) {
    const data = panel.querySelector(".score-data");
    const table = data.querySelector("table");
    const baseline = table.tHead.rows[0].cells[1].textContent;
    const method = table.tHead.rows[0].cells[2].textContent;
    const chart = element("div", "score-chart");
    const legend = element("div", "score-legend");
    legend.append(element("span", "score-key score-key-baseline", baseline), element("span", "score-key score-key-method", method));
    chart.append(legend);

    for (const row of table.tBodies[0].rows) {
      const [name, first, second, gain] = [...row.cells].map(cell => cell.textContent);
      const item = element("div", "score-observation");
      item.setAttribute("role", "img");
      item.setAttribute("aria-label", `${name}. ${baseline}, ${first} decibels. ${method}, ${second} decibels. Gain, ${gain} decibels.`);
      const label = element("div", "score-label");
      label.append(element("strong", "", name), element("span", "score-gain", `${gain} dB`));
      const plot = element("div", "score-plot");
      plot.style.setProperty("--baseline", `${(Number(first) - min) * 100 / (max - min)}%`);
      plot.style.setProperty("--method", `${(Number(second) - min) * 100 / (max - min)}%`);
      plot.append(element("span", "score-span"), element("span", "score-point score-point-baseline", first), element("span", "score-point score-point-method", second));
      item.append(label, plot);
      chart.append(item);
    }

    const axis = element("div", "score-axis");
    axis.setAttribute("aria-hidden", "true");
    for (let tick = min; tick <= max; tick += 4) {
      axis.append(element("span", "", String(tick)));
    }
    chart.append(axis);
    data.before(chart);
    data.open = false;
  }

  function showTab(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    buildChart(panel);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => showTab(index));
    tab.addEventListener("keydown", event => {
      let next;
      switch (event.key) {
        case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
        case "ArrowRight": next = (index + 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      showTab(next);
      tabs[next].focus();
    });
  });
  showTab(0);
  explorer.querySelector(".score-tabs").hidden = false;
})();
