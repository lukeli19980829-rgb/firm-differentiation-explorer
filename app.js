/* All-industry product-space explorer */
(function () {
  "use strict";
  const D = window.DASHBOARD;
  if (!D) {
    document.body.innerHTML = "<p style='padding:24px'>Dashboard data not loaded.</p>";
    return;
  }

  const $ = (id) => document.getElementById(id);
  const M = D.meta;
  const firms = (D.firms || []).map((f, i) => Object.assign(f, { _i: i }));
  const byCode = new Map();
  firms.forEach((f) => {
    const k = String(f.code);
    if (!byCode.has(k)) byCode.set(k, []);
    byCode.get(k).push(f);
  });

  const allIndustries = M.industries.slice();
  const INDUSTRY_LABELS = {
    A01: "A01 — Agriculture",
    A02: "A02 — Forestry",
    A03: "A03 — Animal Husbandry",
    A04: "A04 — Fishery",
    A05: "A05 — Services for Agriculture, Forestry, Animal Husbandry and Fishery",
    B06: "B06 — Coal Mining and Washing",
    B07: "B07 — Oil and Natural Gas Extraction",
    B08: "B08 — Ferrous Metal Mining and Dressing",
    B09: "B09 — Non-ferrous Metal Mining and Dressing",
    B10: "B10 — Non-metallic Mineral Mining and Dressing",
    B11: "B11 — Mining Support Services",
    C13: "C13 — Agricultural and Sideline Food Processing",
    C14: "C14 — Food Manufacturing",
    C15: "C15 — Wine, Beverage and Refined Tea Manufacturing",
    C17: "C17 — Textile Manufacturing",
    C18: "C18 — Textile Garment and Apparel Manufacturing",
    C19: "C19 — Leather, Fur, Feather and Footwear Manufacturing",
    C20: "C20 — Wood, Bamboo, Rattan, Palm and Straw Products",
    C21: "C21 — Furniture Manufacturing",
    C22: "C22 — Paper and Paper Products",
    C23: "C23 — Printing and Reproduction of Recording Media",
    C24: "C24 — Cultural, Educational, Sports and Entertainment Products",
    C25: "C25 — Petroleum Processing, Coking and Nuclear Fuel",
    C26: "C26 — Chemical Raw Materials and Chemical Products",
    C27: "C27 — Pharmaceutical Manufacturing",
    C28: "C28 — Chemical Fiber Manufacturing",
    C29: "C29 — Rubber and Plastic Products",
    C30: "C30 — Non-metallic Mineral Products",
    C31: "C31 — Ferrous Metal Smelting and Rolling",
    C32: "C32 — Non-ferrous Metal Smelting and Rolling",
    C33: "C33 — Metal Products",
    C34: "C34 — General-purpose Machinery",
    C35: "C35 — Special-purpose Machinery",
    C36: "C36 — Automobile Manufacturing",
    C37: "C37 — Railway, Ship, Aerospace and Other Transport Equipment",
    C38: "C38 — Electrical Machinery and Apparatus",
    C39: "C39 — Computers, Communication and Other Electronic Equipment",
    C40: "C40 — Instruments and Meters",
    C41: "C41 — Other Manufacturing",
    C42: "C42 — Comprehensive Utilization of Waste Resources",
    C43: "C43 — Repair of Metal Products, Machinery and Equipment",
    D44: "D44 — Electricity and Heat Production and Supply",
    D45: "D45 — Gas Production and Supply",
    D46: "D46 — Water Production and Supply",
    E47: "E47 — Housing Construction",
    E48: "E48 — Civil Engineering Construction",
    E49: "E49 — Building Decoration and Other Construction",
    E50: "E50 — Building Installation",
    F51: "F51 — Wholesale Trade",
    F52: "F52 — Retail Trade",
    G53: "G53 — Railway Transport",
    G54: "G54 — Road Transport",
    G55: "G55 — Water Transport",
    G56: "G56 — Air Transport",
    G57: "G57 — Pipeline Transport",
    G58: "G58 — Loading, Unloading and Transport Agency",
    G59: "G59 — Warehousing",
    G60: "G60 — Postal Services",
    H61: "H61 — Accommodation",
    H62: "H62 — Catering",
    I63: "I63 — Telecommunications, Radio, Television and Satellite Transmission",
    I64: "I64 — Internet and Related Services",
    I65: "I65 — Software and Information Technology Services",
    K70: "K70 — Real Estate",
    L71: "L71 — Leasing",
    L72: "L72 — Business Services",
    M73: "M73 — Research and Experimental Development",
    M74: "M74 — Professional Technical Services",
    M75: "M75 — Science and Technology Promotion and Application Services",
    N76: "N76 — Water Conservancy Management",
    N77: "N77 — Ecological Protection and Environmental Governance",
    N78: "N78 — Public Facilities Management",
    N79: "N79 — Land Management",
    O79: "O79 — Resident Services",
    O80: "O80 — Repair of Motor Vehicles, Electronic Products and Daily-Use Goods",
    O81: "O81 — Other Services",
    P82: "P82 — Education",
    P83: "P83 — Education and Training",
    Q83: "Q83 — Health",
    Q84: "Q84 — Health and Social Work",
    R85: "R85 — News and Publishing",
    R86: "R86 — Radio, Television, Film and Recording",
    R87: "R87 — Culture and Arts",
    R88: "R88 — Sports",
    R89: "R89 — Entertainment",
    S90: "S90 — Comprehensive",
    S91: "S91 — Other Comprehensive Services",
  };
  const labelOf = (ind) => INDUSTRY_LABELS[ind] || String(ind);
  const industryColor = new Map();
  allIndustries.forEach((ind, i) => {
    const hue = (i * 137.508) % 360;
    industryColor.set(ind, `hsl(${hue.toFixed(1)} 58% 48%)`);
  });

  const uniqueCodes = Array.from(new Set(firms.map((f) => String(f.code)))).sort();
  const anonMap = new Map();
  const anonToCode = new Map();
  uniqueCodes.forEach((c, i) => {
    const v = "F" + String(i + 1).padStart(4, "0");
    anonMap.set(c, v);
    anonToCode.set(v, c);
  });

  const state = {
    year: Number(M.years[M.years.length - 1]),
    industries: new Set(allIndustries),
    colorMode: "industry",
    anon: false,
    selected: null,
    egoMode: "own",
    egoMax: 10,
    egoIndustries: new Set(allIndustries),
    trajectoryCode: null,
  };

  const fmt = (v, d = 2) => (v === null || v === undefined || Number.isNaN(Number(v)) ? "—" : Number(v).toFixed(d));
  const pctFmt = (v) => (v === null || v === undefined ? "—" : `${(100 * Number(v)).toFixed(0)}%`);
  const displayCode = (c) => state.anon ? (anonMap.get(String(c)) || String(c)) : String(c).padStart(6, "0");

  function setYearOptions() {
    const sel = $("yearSel");
    sel.innerHTML = "";
    M.years.slice().reverse().forEach((y) => {
      const o = document.createElement("option");
      o.value = String(y);
      o.textContent = String(y);
      if (Number(y) === state.year) o.selected = true;
      sel.appendChild(o);
    });
  }

  function buildIndustryChecklist(container) {
    container.innerHTML = "";
    allIndustries.forEach((ind) => {
      const label = document.createElement("label");
      label.className = "checklist-item";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.value = ind;
      input.checked = true;
      const text = document.createElement("span");
      text.textContent = labelOf(ind);
      label.appendChild(input);
      label.appendChild(text);
      container.appendChild(label);
    });
  }

  function syncIndustryChecklists(container, selected) {
    Array.from(container.querySelectorAll("input[type=checkbox]")).forEach((input) => {
      input.checked = selected.has(input.value);
    });
  }

  function checkedIndustries(container) {
    return new Set(Array.from(container.querySelectorAll("input[type=checkbox]:checked")).map((input) => input.value));
  }

  function industrySummaryText(size) {
    if (size === allIndustries.length) return "All industries";
    if (size === 0) return "None selected";
    return `${size} of ${allIndustries.length} selected`;
  }

  function syncIndustryCount() {
    $("industryCount").textContent = industrySummaryText(state.industries.size);
  }

  function syncEgoIndustryCount() {
    $("egoIndustryCount").textContent = industrySummaryText(state.egoIndustries.size);
  }

  function syncEgoSummary() {
    const f = state.selected === null ? null : firms[state.selected];
    if (!f) {
      $("egoSummary").textContent = "No focal firm selected";
      return;
    }
    $("egoSummary").textContent = `${displayCode(f.code)} · ${labelOf(f.industry)} · ${f.year}`;
  }

  function selectedFirmsForSpace() {
    return firms.filter((f) => f.year === state.year && state.industries.has(f.industry) && f.centrality !== null);
  }

  function baseLayout(title) {
    return {
      title: { text: title, x: 0.02, font: { size: 15 } },
      margin: { l: 55, r: 20, t: 42, b: 45 },
      paper_bgcolor: "#ffffff",
      plot_bgcolor: "#ffffff",
      font: { family: "Segoe UI, Microsoft YaHei, Arial", size: 11, color: "#1f2a37" },
      hovermode: "closest",
      xaxis: { zeroline: false, gridcolor: "#e8edf4", title: "" },
      yaxis: { zeroline: false, gridcolor: "#e8edf4", title: "" },
      legend: { orientation: "h", x: 0, y: -0.16, font: { size: 9 } },
      showlegend: false,
    };
  }

  function renderProduct() {
    const data = selectedFirmsForSpace();
    $("spaceCount").textContent = `${data.length.toLocaleString()} firm-years in ${state.industries.size} industries`;
    if (!data.length) {
      Plotly.react("plotSpace", [], Object.assign(baseLayout("Product space"), { annotations: [{ text: "No firms for this year/industry selection", showarrow: false }] }), { responsive: true, displaylogo: false });
      return;
    }

    const traces = [];
    if (state.colorMode === "centrality") {
      traces.push({
        type: "scattergl",
        mode: "markers",
        x: data.map((f) => f.x),
        y: data.map((f) => f.y),
        customdata: data.map((f) => [f._i]),
        text: data.map((f) => displayCode(f.code)),
        marker: {
          size: 4,
          opacity: 0.68,
          color: data.map((f) => f.centrality),
          colorscale: "RdBu",
          reversescale: true,
          colorbar: { title: "Centrality", thickness: 12 },
          line: { width: 0 },
        },
        hovertemplate: "<b>%{text}</b><br>%{customdata[0]}<extra></extra>",
      });
    } else {
      const groups = new Map();
      data.forEach((f) => {
        if (!groups.has(f.industry)) groups.set(f.industry, []);
        groups.get(f.industry).push(f);
      });
      Array.from(groups.entries()).sort((a, b) => a[0].localeCompare(b[0])).forEach(([ind, rows]) => {
        traces.push({
          type: "scattergl",
          mode: "markers",
          name: labelOf(ind),
          x: rows.map((f) => f.x),
          y: rows.map((f) => f.y),
          customdata: rows.map((f) => [f._i]),
          text: rows.map((f) => displayCode(f.code)),
          marker: { size: 4, opacity: 0.65, color: industryColor.get(ind), line: { width: 0 } },
          hovertemplate: `<b>%{text}</b><br>${labelOf(ind)}<extra></extra>`,
        });
      });
    }

    const layout = baseLayout(`Product space · ${state.year} · ${data.length.toLocaleString()} firms`);
    layout.showlegend = state.colorMode === "industry" && state.industries.size <= 18;
    layout.legend = { orientation: "h", x: 0, y: -0.12, font: { size: 9 } };
    Plotly.react("plotSpace", traces, layout, { responsive: true, displaylogo: false });
  }

  function renderDetail() {
    const f = state.selected === null ? null : firms[state.selected];
    if (!f) {
      $("detailPanel").innerHTML = '<p class="muted">Select a firm to see details and its closest competitors.</p>';
      return;
    }
    const kw = String(f.keywords || "").split(/\s+/).filter(Boolean).slice(0, 14);
    $("detailPanel").innerHTML = `
      <div class="detail-title">${displayCode(f.code)}</div>
      <div class="detail-sub">${labelOf(f.industry)} · ${f.year}</div>
      <table>
        <tr><th>Centrality</th><td class="num">${fmt(f.centrality, 3)}</td></tr>
        <tr><th>Rank in group</th><td class="num">${f.rank === null ? "—" : f.rank}</td></tr>
        <tr><th>Percentile</th><td class="num">${pctFmt(f.pct)}</td></tr>
        <tr><th>Group size</th><td class="num">${f.n}</td></tr>
        <tr><th>Source</th><td>${f.source}</td></tr>
      </table>
      <div class="kw">${kw.map((k) => `<span class="pill">${k}</span>`).join("")}</div>
      <p class="hint" style="margin-top:14px">Click “Ego network” above to explore its precomputed peers.</p>
    `;
  }

  function similarityColor(t) {
    // blue -> yellow -> red; t in [0,1]
    const stops = [[44, 123, 182], [255, 255, 191], [215, 48, 39]];
    const x = Math.max(0, Math.min(1, Number(t)));
    const seg = x < 0.5 ? 0 : 1;
    const local = x < 0.5 ? x * 2 : (x - 0.5) * 2;
    const a = stops[seg], b = stops[seg + 1];
    const rgb = a.map((v, i) => Math.round(v + (b[i] - v) * local));
    return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
  }

  function peerRows() {
    const f = state.selected === null ? null : firms[state.selected];
    if (!f) return [];
    const raw = state.egoMode === "own" ? (f.own || []) : (f.global || []);
    const seen = new Set();
    const rows = [];
    raw.forEach(([idx, sim]) => {
      if (idx === f._i || seen.has(idx)) return;
      const p = firms[idx];
      if (!p || !state.egoIndustries.has(p.industry)) return;
      seen.add(idx);
      rows.push({ idx, sim, firm: p });
    });
    rows.sort((a, b) => b.sim - a.sim);
    return rows.slice(0, state.egoMax);
  }

  function renderEgo() {
    const f = state.selected === null ? null : firms[state.selected];
    if (!f) {
      Plotly.react("egoPlot", [], Object.assign(baseLayout("Ego network"), { annotations: [{ text: "Select a firm in Product space or search a code", showarrow: false }] }), { responsive: true, displaylogo: false });
      $("egoInfo").innerHTML = '<p class="muted">No focal firm selected.</p>';
      $("egoTable").innerHTML = "";
      syncEgoSummary();
      return;
    }
    const rows = peerRows();
    syncEgoSummary();
    const n = rows.length;
    const angles = rows.map((_, i) => (2 * Math.PI * i) / Math.max(n, 1) - Math.PI / 2);
    const r = 1.0;
    const xs = [0].concat(angles.map((a) => r * Math.cos(a)));
    const ys = [0].concat(angles.map((a) => r * Math.sin(a)));
    const nodeText = [displayCode(f.code)].concat(rows.map((r0) => displayCode(r0.firm.code)));
    const nodeIndustry = [f.industry].concat(rows.map((r0) => r0.firm.industry));
    const nodeColor = nodeIndustry.map((ind) => industryColor.get(ind));
    const sims = rows.map((r0) => r0.sim);
    const lo = sims.length ? Math.min(...sims) : 0;
    const hi = sims.length ? Math.max(...sims) : 1;
    const span = Math.max(hi - lo, 1e-9);

    const traces = [];
    rows.forEach((row, i) => {
      const t = (row.sim - lo) / span;
      traces.push({
        type: "scatter",
        mode: "lines",
        x: [0, xs[i + 1]],
        y: [0, ys[i + 1]],
        line: { color: similarityColor(t), width: 2 },
        opacity: 0.55 + 0.35 * t,
        hoverinfo: "text",
        text: `${displayCode(f.code)} — ${displayCode(row.firm.code)}<br>Similarity ${fmt(row.sim, 3)}`,
        showlegend: false,
      });
    });
    traces.push({
      type: "scatter",
      mode: "markers+text",
      x: xs,
      y: ys,
      text: nodeText,
      textposition: "top center",
      textfont: { size: 10 },
      marker: { size: 13, color: nodeColor, line: { color: "#ffffff", width: 1.5 } },
      customdata: [f._i].concat(rows.map((r0) => r0.idx)),
      hovertemplate: "<b>%{text}</b><extra></extra>",
      showlegend: false,
    });
    Plotly.react("egoPlot", traces, Object.assign(baseLayout(`Ego network · ${displayCode(f.code)} · ${n} peers`), {
      xaxis: { visible: false, range: [-1.35, 1.35] },
      yaxis: { visible: false, range: [-1.35, 1.35] },
      margin: { l: 10, r: 10, t: 42, b: 10 },
    }), { responsive: true, displaylogo: false });

    $("egoInfo").innerHTML = `
      <div class="detail-title">${displayCode(f.code)}</div>
      <div class="detail-sub">${labelOf(f.industry)} · ${f.year} · ${state.egoMode === "own" ? "within industry" : "global"} candidates</div>
      <p class="hint">Edges are fixed-width lines; colour and opacity encode similarity. The table gives exact values.</p>
    `;
    const header = "<tr><th>Peer</th><th>Industry</th><th class='num'>Similarity</th><th class='num'>Centrality</th></tr>";
    $("egoTable").innerHTML = `<table>${header}${rows.map((r0) => `<tr><td>${displayCode(r0.firm.code)}</td><td>${labelOf(r0.firm.industry)}</td><td class="num">${fmt(r0.sim, 3)}</td><td class="num">${fmt(r0.firm.centrality, 3)}</td></tr>`).join("")}</table>`;
  }

  function renderOverview() {
    const rows = (D.summary || []).filter((s) => s.year === state.year && state.industries.has(s.industry));
    const data = firms.filter((f) => f.year === state.year && state.industries.has(f.industry) && f.centrality !== null);
    const total = data.length;
    const groups = rows.length;
    const mean = total ? data.reduce((a, f) => a + f.centrality, 0) / total : null;
    $("overviewCount").textContent = `${state.year} · ${state.industries.size} industries selected`;
    $("overviewCards").innerHTML = `
      <div><div class="card-label">Firm-years</div><div class="card-value">${total.toLocaleString()}</div></div>
      <div><div class="card-label">Year-industry groups</div><div class="card-value">${groups}</div></div>
      <div><div class="card-label">Mean centrality</div><div class="card-value">${fmt(mean, 3)}</div></div>
      <div><div class="card-label">Selected industries</div><div class="card-value">${state.industries.size}</div></div>
    `;
    const hist = {
      type: "histogram",
      x: data.map((f) => f.centrality),
      nbinsx: 45,
      marker: { color: "#1769aa" },
      opacity: 0.8,
    };
    Plotly.react("overviewHist", [hist], Object.assign(baseLayout("Centrality distribution"), { yaxis: { title: "Firms", gridcolor: "#e8edf4" }, xaxis: { title: "Centrality", gridcolor: "#e8edf4" } }), { responsive: true, displaylogo: false });
    const tableRows = rows.slice().sort((a, b) => b.n - a.n).map((s) => `<tr><td>${labelOf(s.industry)}</td><td class="num">${s.n}</td><td class="num">${fmt(s.meanCentrality, 3)}</td></tr>`).join("");
    $("overviewTable").innerHTML = `<table><tr><th>Industry</th><th class="num">Firms</th><th class="num">Mean centrality</th></tr>${tableRows}</table>`;
  }

  function findFirm(codeText, year) {
    let code = String(codeText || "").trim().toUpperCase();
    if (anonToCode.has(code)) code = anonToCode.get(code);
    let list = byCode.get(code) || [];
    if (!list.length && /^0+\d+$/.test(code)) {
      list = byCode.get(code.replace(/^0+/, "")) || [];
    }
    if (!list.length) return null;
    return list.find((f) => f.year === year) || list[list.length - 1];
  }

  function renderTrajectory() {
    const f = state.selected === null ? null : firms[state.selected];
    if (!f) {
      $("trajectoryTable").innerHTML = '<p class="muted">Select a firm first.</p>';
      Plotly.react("trajectoryPlot", [], baseLayout("Centrality over time"), { responsive: true, displaylogo: false });
      Plotly.react("trajectoryXY", [], baseLayout("Product-space path"), { responsive: true, displaylogo: false });
      return;
    }
    const history = (byCode.get(String(f.code)) || []).slice().sort((a, b) => a.year - b.year);
    $("trajectoryInput").value = displayCode(f.code);
    Plotly.react("trajectoryPlot", [{
      type: "scatter", mode: "lines+markers", x: history.map((h) => h.year),
      y: history.map((h) => h.centrality), line: { color: "#1769aa", width: 2 },
      marker: { size: 7, color: "#1769aa" }, hovertemplate: "Year %{x}<br>Centrality %{y:.3f}<extra></extra>",
    }], Object.assign(baseLayout(`Centrality over time · ${displayCode(f.code)}`), { xaxis: { title: "Year", gridcolor: "#e8edf4" }, yaxis: { title: "Within-industry centrality", gridcolor: "#e8edf4" } }), { responsive: true, displaylogo: false });
    Plotly.react("trajectoryXY", [{
      type: "scatter", mode: "lines+markers+text", x: history.map((h) => h.x), y: history.map((h) => h.y),
      text: history.map((h) => String(h.year)), textposition: "top center",
      line: { color: "#d95f0e", width: 2 }, marker: { size: 8, color: history.map((h) => h.centrality), colorscale: "RdBu", reversescale: true, showscale: false },
      hovertemplate: "%{text}<br>Centrality %{marker.color:.3f}<extra></extra>",
    }], Object.assign(baseLayout("Product-space path"), { xaxis: { visible: false }, yaxis: { visible: false } }), { responsive: true, displaylogo: false });
    $("trajectoryTable").innerHTML = `<table><tr><th>Year</th><th>Industry</th><th class="num">Centrality</th><th class="num">Rank</th><th class="num">Group N</th></tr>${history.map((h) => `<tr><td>${h.year}</td><td>${labelOf(h.industry)}</td><td class="num">${fmt(h.centrality, 3)}</td><td class="num">${h.rank === null ? "—" : h.rank}</td><td class="num">${h.n}</td></tr>`).join("")}</table>`;
  }

  function renderAll() {
    renderProduct();
    renderDetail();
    renderEgo();
    renderOverview();
    renderTrajectory();
  }

  function setView(view) {
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    document.querySelectorAll(".view").forEach((s) => s.classList.toggle("active", s.id === "view-" + view));
    if (view === "space") Plotly.Plots.resize("plotSpace");
    if (view === "ego") Plotly.Plots.resize("egoPlot");
    if (view === "overview") Plotly.Plots.resize("overviewHist");
    if (view === "trajectory") { Plotly.Plots.resize("trajectoryPlot"); Plotly.Plots.resize("trajectoryXY"); }
  }

  function selectFirm(f) {
    if (!f) return;
    state.selected = f._i;
    renderDetail();
    renderEgo();
    renderTrajectory();
  }

  function submitFirmSearch() {
    const value = $("searchInput").value.trim();
    if (!value) { $("searchInput").focus(); return; }
    const f = findFirm(value, state.year);
    if (!f) { alert("Firm not found for the selected year."); return; }
    selectFirm(f);
    setView("space");
  }

  function updateIndustriesFromChecklist() {
    state.industries = checkedIndustries($("industryChecklist"));
    syncIndustryCount();
    renderProduct();
    renderOverview();
  }

  function updateEgoIndustriesFromChecklist() {
    state.egoIndustries = checkedIndustries($("egoIndustryChecklist"));
    syncEgoIndustryCount();
    renderEgo();
  }

  setYearOptions();
  buildIndustryChecklist($("industryChecklist"));
  buildIndustryChecklist($("egoIndustryChecklist"));
  syncIndustryChecklists($("industryChecklist"), state.industries);
  syncIndustryChecklists($("egoIndustryChecklist"), state.egoIndustries);
  syncIndustryCount();
  syncEgoIndustryCount();
  $("heroCount").textContent = Number(M.count).toLocaleString();
  renderAll();

  $("yearSel").addEventListener("change", (e) => {
    state.year = Number(e.target.value);
    renderProduct();
    renderOverview();
  });
  $("industryChecklist").addEventListener("change", (e) => {
    if (e.target.matches("input[type=checkbox]")) updateIndustriesFromChecklist();
  });
  $("allIndustries").addEventListener("click", () => {
    state.industries = new Set(allIndustries);
    syncIndustryChecklists($("industryChecklist"), state.industries);
    syncIndustryCount();
    renderProduct();
    renderOverview();
  });
  $("clearIndustries").addEventListener("click", () => {
    state.industries = new Set();
    syncIndustryChecklists($("industryChecklist"), state.industries);
    syncIndustryCount();
    renderProduct();
    renderOverview();
  });
  $("colorMode").addEventListener("change", (e) => { state.colorMode = e.target.value; renderProduct(); });
  $("anonToggle").addEventListener("change", (e) => { state.anon = e.target.checked; renderAll(); });
  $("searchBtn").addEventListener("click", submitFirmSearch);
  $("searchInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitFirmSearch();
  });
  $("egoMode").addEventListener("change", (e) => { state.egoMode = e.target.value; renderEgo(); });
  $("egoMax").addEventListener("input", (e) => { state.egoMax = Number(e.target.value); $("egoMaxLabel").textContent = e.target.value; renderEgo(); });
  $("egoIndustryChecklist").addEventListener("change", (e) => {
    if (e.target.matches("input[type=checkbox]")) updateEgoIndustriesFromChecklist();
  });
  $("egoAllIndustries").addEventListener("click", () => {
    state.egoIndustries = new Set(allIndustries);
    syncIndustryChecklists($("egoIndustryChecklist"), state.egoIndustries);
    syncEgoIndustryCount();
    renderEgo();
  });
  $("egoClearIndustries").addEventListener("click", () => {
    state.egoIndustries = new Set();
    syncIndustryChecklists($("egoIndustryChecklist"), state.egoIndustries);
    syncEgoIndustryCount();
    renderEgo();
  });
  document.addEventListener("click", (e) => {
    document.querySelectorAll("details.multi-picker[open]").forEach((picker) => {
      if (!picker.contains(e.target)) picker.open = false;
    });
  });
  $("trajectoryBtn").addEventListener("click", () => {
    const f = findFirm($("trajectoryInput").value, state.year);
    if (!f) { alert("Firm not found."); return; }
    selectFirm(f);
  });
  $("trajectoryInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("trajectoryBtn").click();
  });
  document.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  document.getElementById("plotSpace").on("plotly_click", (ev) => {
    const p = ev.points && ev.points[0];
    if (!p || !p.customdata) return;
    const f = firms[p.customdata[0]];
    if (f) { selectFirm(f); }
  });
})();
