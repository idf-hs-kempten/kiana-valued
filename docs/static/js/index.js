// Page logic in plain JavaScript (no jQuery), next to bulma-carousel.
// Everything is loaded from this site only, see the Content-Security-Policy in index.html.

var COLORS = {
  teal: "#3babb9", petrol: "#0b5b5d", deep: "#0f3433", ink: "#140f07",
  soft: "#9fd9df", line: "#d5e3e4", muted: "#5d6b6c",
};
var SVG_NS = "http://www.w3.org/2000/svg";
// Icons as inline SVG (Font Awesome Free 5.15.1, CC BY 4.0); the icon library itself is not loaded.
var ICONS = {
  play: '<svg class="ico" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M424.4 214.7L72.4 6.6C43.8-10.3 0 6.1 0 47.9V464c0 37.5 40.7 60.1 72.4 41.3l352-208c31.4-18.5 31.5-64.1 0-82.6z"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path fill="currentColor" d="M144 479H48c-26.5 0-48-21.5-48-48V79c0-26.5 21.5-48 48-48h96c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48zm304-48V79c0-26.5-21.5-48-48-48h-96c-26.5 0-48 21.5-48 48v352c0 26.5 21.5 48 48 48h96c26.5 0 48-21.5 48-48z"/></svg>',
};

// ------------------------------------------------------------------ language
// The page language comes from <html lang>: index.html is German, en/index.html English. Both pages share this
// script and the data; every text the script writes is in TEXT, data fields have an English twin "<key>_en".
var LANG = document.documentElement.lang === "en" ? "en" : "de";
var LOCALE = LANG === "en" ? "en-GB" : "de-DE";
var PCT = LANG === "en" ? "%" : " %";
// Site root, taken from this script's own URL, so the page in en/ loads the same data and images.
var ROOT = new URL("../../", document.currentScript.src).href;

function asset(path) { return /^\.\//.test(path) ? ROOT + path.slice(2) : path; }
function pick(obj, key) { return LANG === "en" && obj[key + "_en"] !== undefined ? obj[key + "_en"] : obj[key]; }
function num(v, min, max) { return v.toLocaleString(LOCALE, { minimumFractionDigits: min || 0, maximumFractionDigits: max === undefined ? min || 0 : max }); }
function tx(key) {
  var value = TEXT[LANG][key];
  return typeof value === "function" ? value.apply(null, Array.prototype.slice.call(arguments, 1)) : value;
}

var TEXT = {
  de: {
    anonymous: "Paper in der Begutachtung (doppelt blind)", copied: "Kopiert", copy: "Kopieren",
    parts: "Teile", prices: "Stückpreise",
    ladderAria: function (m) { return "Median-" + m + " je Experiment"; },
    ladderCaption: function (m) { return { APE: "Median-APE in %", AE: "Median-AE in €" }[m] + ", alle gültigen Stückpreise je Experiment · niedriger ist besser"; },
    lotsNote: function (l) {
      return " Ein Teil kann mit mehreren Losgrößen eingehen: Über die " + l.parts + " Teile von Experiment " + l.experiment +
        " sind es im Mittel " + num(l.mean, 2) + " und im Median " + num(l.median, 0, 1) + " Stückpreise je Teil, höchstens " +
        l.max + "; " + num(l.share_multi, 0, 1) + PCT + " der Teile haben mehr als eine Losgröße (" + l.prices + " Stückpreise insgesamt).";
    },
    humanCount: function (h) { return h.n + " anderen Teilen" + (typeof h.prices === "number" ? " (" + h.prices + " Stückpreise)" : ""); },
    cdfAria: "Kumulierte Verteilung des prozentualen Fehlers je Stückpreis", cdfY: "Anteil der Stückpreise",
    companyCaption: "Median-APE je Firma · kürzer ist besser",
    resultKicker: "Ergebnis des Laufs",
    resultTitle: function (dev) {
      return dev <= 0.05 ? "Fast genau getroffen: Die Schätzung des Agenten liegt sehr nah am echten Preis"
        : dev <= 0.25 ? "Nah dran: Die Schätzung des Agenten weicht höchstens " + num(dev * 100) + PCT + " vom echten Preis ab"
        : "Deutlich daneben: Die Schätzung des Agenten weicht bis zu " + num(dev * 100) + PCT + " vom echten Preis ab";
    },
    resultAria: "Balkendiagramm, Stückpreis des Agenten neben dem echten Preis",
    resultPair: function (q, agent, real) { return q + " Stück: Agent " + agent + ", echter Preis " + real; },
    resultAgent: "Schätzung des Agenten", resultActual: "Echter Preis", resultQty: function (q) { return q + " Stück"; },
    resultY: "Stückpreis (€)",
    resultNote: "Stückpreise für dieses eine Beispielteil. Ein einzelnes Teil sagt noch nichts über die Genauigkeit im " +
      "Allgemeinen; die Auswertung über alle Teile steht weiter oben unter „Ergebnisse“.",
    statRuntime: "Laufzeit", statTools: "Werkzeugaufrufe", statLlm: "Modellaufrufe", million: " Mio.", thousand: " Tsd.",
    statTokensIn: "Tokens gelesen (Kontext je Aufruf summiert)", statTokensOut: "Tokens geschrieben",
    statPrice: function (qty) { return "Stückpreis bei " + qty.join(" / ") + " Stück · Vergleich mit Ist-Preis ↓"; },
    model: function (run) {
      return "Modell: " + run.model + (run.reasoning ? ", Reasoning " + run.reasoning : "") +
        " · größter Kontext " + num(run.max_context / 1e3) + " Tsd. Tokens";
    },
    pulled: "vorgezogen", later: "nachgeholt",
    steps: function (n) { return n + (n === 1 ? " Schritt" : " Schritte"); },
    failed: "Fehler", thought: "Überlegung des Agenten", closing: "Abschlussnachricht des Agenten",
    swapAria: function (a, b) { return "Phase " + a + " und " + b + ", vom Agenten getauscht"; },
    swapEarly: function (p) { return ", vom Agenten vor Phase " + p + " gezogen"; },
    swapLate: function (p) { return ", vom Agenten erst nach Phase " + p + " bearbeitet"; },
    segAria: function (p, name, mins, swap) { return "Phase " + p + ", " + name + ", " + mins + " Minuten" + swap + ": im Ablauf öffnen"; },
    swapped: "⇄ getauscht",
    lines: function (n) { return n + " Zeilen"; }, finalState: "Endstand", contentOf: function (f) { return "Inhalt von " + f; },
    viewed: ", vom Agenten angesehen", step: "Schritt",
    part: "Teil", renderOf: "Rendering von Teil ", similarPart: "Ähnliches Teil ",
    next: "Nächste Teile", previous: "Vorherige Teile",
    pause: "Pause", play: "Abspielen", pauseAria: "Automatisches Weiterschalten anhalten", playAria: "Automatisch weiterschalten",
    firstUse: " (erstmals)", experiment: "Experiment",
    loadError: "data/*.json konnte nicht geladen werden. Den Ordner über HTTP ausliefern, z. B. mit <code>python -m http.server</code>.",
  },
  en: {
    anonymous: "Paper under double-blind review", copied: "Copied", copy: "Copy",
    parts: "parts", prices: "unit prices",
    ladderAria: function (m) { return "Median " + m + " per experiment"; },
    ladderCaption: function (m) { return { APE: "Median APE in %", AE: "Median AE in €" }[m] + ", all valid unit prices per experiment · lower is better"; },
    lotsNote: function (l) {
      return " A part can count with several lot sizes: across the " + l.parts + " parts of experiment " + l.experiment +
        " there are " + num(l.mean, 2) + " unit prices per part on average and " + num(l.median, 0, 1) + " in the median, at most " +
        l.max + "; " + num(l.share_multi, 0, 1) + PCT + " of the parts have more than one lot size (" + l.prices + " unit prices in total).";
    },
    humanCount: function (h) { return h.n + " other parts" + (typeof h.prices === "number" ? " (" + h.prices + " unit prices)" : ""); },
    cdfAria: "Cumulative distribution of the percentage error per unit price", cdfY: "Share of unit prices",
    companyCaption: "Median APE per company · shorter is better",
    resultKicker: "Result of the run",
    resultTitle: function (dev) {
      return dev <= 0.05 ? "Almost spot on: the agent's estimate is very close to the real price"
        : dev <= 0.25 ? "Close: the agent's estimate is at most " + num(dev * 100) + PCT + " off the real price"
        : "Clearly off: the agent's estimate is up to " + num(dev * 100) + PCT + " off the real price";
    },
    resultAria: "Bar chart, the agent's unit price next to the real price",
    resultPair: function (q, agent, real) { return q + (q === 1 ? " piece" : " pieces") + ": agent " + agent + ", real price " + real; },
    resultAgent: "Agent's estimate", resultActual: "Real price", resultQty: function (q) { return q + (q === 1 ? " piece" : " pieces"); },
    resultY: "Unit price (€)",
    resultNote: "Unit prices for this one example part. A single part says nothing about accuracy in general; " +
      "the evaluation over all parts is further up under “Results”.",
    statRuntime: "Runtime", statTools: "Tool calls", statLlm: "Model calls", million: " M", thousand: " k",
    statTokensIn: "Tokens read (context summed over calls)", statTokensOut: "Tokens written",
    statPrice: function (qty) { return "Unit price at " + qty.join(" / ") + " pieces · compared with the real price ↓"; },
    model: function (run) {
      return "Model: " + run.model + (run.reasoning ? ", reasoning " + run.reasoning : "") +
        " · largest context " + num(run.max_context / 1e3) + "k tokens";
    },
    pulled: "pulled forward", later: "done later",
    steps: function (n) { return n + (n === 1 ? " step" : " steps"); },
    failed: "Error", thought: "Agent's reasoning", closing: "Agent's final message",
    swapAria: function (a, b) { return "Phase " + a + " and " + b + ", swapped by the agent"; },
    swapEarly: function (p) { return ", pulled before phase " + p + " by the agent"; },
    swapLate: function (p) { return ", done by the agent only after phase " + p; },
    segAria: function (p, name, mins, swap) { return "Phase " + p + ", " + name + ", " + mins + " minutes" + swap + ": open in the steps"; },
    swapped: "⇄ swapped",
    lines: function (n) { return n + " lines"; }, finalState: "Final state", contentOf: function (f) { return "Contents of " + f; },
    viewed: ", viewed by the agent", step: "step",
    part: "Part", renderOf: "Rendering of part ", similarPart: "Similar part ",
    next: "Next parts", previous: "Previous parts",
    pause: "Pause", play: "Play", pauseAria: "Stop advancing automatically", playAria: "Advance automatically",
    firstUse: " (first use)", experiment: "Experiment",
    loadError: "Could not load data/*.json. Serve the folder over HTTP, e.g. with <code>python -m http.server</code>.",
  },
};

// Labels that export_run.py writes in German into data/run.json, with their English versions.
var RUN_LABELS_EN = {
  "Bild angesehen": "Viewed image", "Datei angelegt": "Created file", "Datei geändert": "Edited file",
  "Ergebnis abgegeben": "Submitted result", "Ausgabe": "Output", "Befehl": "Command", "Menge": "Quantity",
  "Stückpreis": "Unit price",
};
function runLabel(text) {
  if (LANG !== "en") return text;
  return RUN_LABELS_EN[text] || text.replace(/^Inhalt von /, "Contents of ").replace(/^Änderung in /, "Change in ")
    .replace(/^ganze Ausgabe/, "full output").replace(/\((\d+) Zeilen\)$/, "($1 lines)")
    .replace(/^Stückpreise je Menge$/, "Unit prices per quantity");
}

function $(selector, root) { return (root || document).querySelector(selector); }
function $$(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }

function el(tag, attrs, html) {
  var node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
  if (html !== undefined) node.innerHTML = html;
  return node;
}

function svgEl(name, attrs, text) {
  var node = document.createElementNS(SVG_NS, name);
  Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
  if (text !== undefined) node.textContent = text;
  return node;
}

function picture(src, alt) {
  return el("img", { src: src, alt: alt, loading: "lazy" });
}

// "no-cache": the browser asks the server every time whether the file changed (a short 304 if not), so updated
// data/*.json shows up at once instead of an older cached copy.
function getJSON(url) {
  return fetch(url, { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error(url + ": " + r.status);
    return r.json();
  });
}

// ------------------------------------------------------------------ hero
// Every hero element is optional: a block that is commented out in index.html is simply skipped.
function setHTML(selector, html) { var node = $(selector); if (node) node.innerHTML = html; }
function setText(selector, text) { var node = $(selector); if (node) node.textContent = text; }

function renderHero() {
  var site = window.SITE;
  document.body.classList.toggle("show-todo", site.showTodo);
  var banner = $("#placeholder-banner");
  if (banner) banner.hidden = !site.showTodo;

  if (site.anonymous || !site.authors.length) {
    setHTML("#authors", '<span class="author-block">Anonymous Authors</span>');
    setHTML("#affiliations", "");
    setText("#venue", tx("anonymous"));
  } else {
    setHTML("#authors", site.authors.map(function (a) {
      var name = a.url ? '<a href="' + a.url + '">' + a.name + "</a>" : a.name;
      var sup = (a.affiliations || []).join(",") + (a.equal ? "*" : "");
      return '<span class="author-block">' + name + (sup ? "<sup>" + sup + "</sup>" : "") + "</span>";
    }).join(", "));
    setHTML("#affiliations", site.affiliations.map(function (aff, i) {
      return '<span class="author-block"><sup>' + (i + 1) + "</sup>" + aff + "</span>";
    }).join(" "));
    setText("#venue", site.venue);
  }

  $$("[data-link]").forEach(function (a) {
    var url = site.anonymous ? "" : site.links[a.dataset.link];
    if (url) {
      a.href = url;
    } else {
      a.classList.add("is-disabled");
      a.setAttribute("aria-disabled", "true");
      a.setAttribute("tabindex", "-1");
    }
  });

  setText("#bibtex-text", site.bibtex);
  var copy = $("#copy-bibtex");
  if (copy) {
    copy.addEventListener("click", function () {
      var label = copy.querySelector("span:last-child");
      navigator.clipboard.writeText(site.bibtex).then(function () {
        label.textContent = tx("copied");
        setTimeout(function () { label.textContent = tx("copy"); }, 1500);
      });
    });
  }
}

// ------------------------------------------------------------------ key numbers
function renderKeyNumbers(results) {
  $("#key-numbers").innerHTML = results.key_numbers.map(function (k) {
    return '<div class="column"><div class="key-number"><span class="big">' + pick(k, "value") +
      '</span><span class="small">' + pick(k, "label") + "</span></div></div>";
  }).join("");
}

// ------------------------------------------------------------------ ladder chart
function axisTitle(xPos, yPos, text) {
  return svgEl("text", { x: xPos, y: yPos, transform: "rotate(-90 " + xPos + " " + yPos + ")",
                         "text-anchor": "middle", class: "axis-title" }, text);
}

function niceStep(rough) {
  var p = Math.pow(10, Math.floor(Math.log10(rough))), f = rough / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

// Short names under the bars, two lines each, so the chart reads without the method section.
var SHORT = {
  de: {
    "1": ["STEP-Text"], "1.1": ["Zeichnung"], "2": ["STEP-Text", "+ Metadaten"], "2.1": ["Zeichnung", "+ Metadaten"],
    "3": ["STEP-Text", "+ GEPA"], "3.1": ["Zeichnung", "+ GEPA"], "4": ["Agent"], "5": ["Agent", "+ Referenzen"],
    "5.1": ["wie 5,", "Qwen3.8"],
  },
  en: {
    "1": ["STEP text"], "1.1": ["Drawing"], "2": ["STEP text", "+ metadata"], "2.1": ["Drawing", "+ metadata"],
    "3": ["STEP text", "+ GEPA"], "3.1": ["Drawing", "+ GEPA"], "4": ["Agent"], "5": ["Agent", "+ references"],
    "5.1": ["as 5,", "Qwen3.8"],
  },
};

function renderLadder(results, metric) {
  var host = $("#ladder-chart");
  host.innerHTML = "";
  var exps = results.experiments;
  var W = 860, H = 372, left = 74, right = 20, top = 16, bottom = 76;
  // the human reference is drawn only where the data carries it (APE; the AE depends on the price level)
  var human = typeof results.human[metric] === "number" ? results.human[metric] : null;
  var raw = Math.max.apply(null, exps.map(function (e) { return e[metric]; }).concat(human === null ? [] : [human])) * 1.08;
  var step = niceStep(raw / 4), max = step * 4;
  var y = function (v) { return top + (H - top - bottom) * (1 - v / max); };
  var slot = (W - left - right) / exps.length;
  var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": tx("ladderAria", metric) });

  for (var t = 0; t <= 4; t++) {
    var v = step * t;
    svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(v), y2: y(v), class: "grid" }));
    svg.appendChild(svgEl("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, +v.toFixed(2)));
  }
  // the human reference sits behind the bars and their labels
  if (human !== null) svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(human), y2: y(human), class: "human" }));
  var legend = $(".legend-human");
  if (legend) legend.hidden = human === null;
  exps.forEach(function (e, i) {
    var x = left + i * slot + slot * 0.18, w = slot * 0.64;
    var fill = e.group === "fewshot" ? COLORS.petrol : e.group === "agent" ? COLORS.teal : COLORS.soft;
    var bar = svgEl("rect", { x: x, width: w, y: y(e[metric]), height: y(0) - y(e[metric]), rx: 4, fill: fill, class: "bar" });
    bar.appendChild(svgEl("title", {}, pick(e, "label") + ": " + num(e[metric], 0, 2) + " (" + e.n + " " + tx("parts") +
      (typeof e.prices === "number" ? ", " + e.prices + " " + tx("prices") : "") + ")"));
    svg.appendChild(bar);
    svg.appendChild(svgEl("text", { x: x + w / 2, y: y(e[metric]) - 6, "text-anchor": "middle", class: "value-label" }, Math.round(e[metric])));
    svg.appendChild(svgEl("text", { x: x + w / 2, y: H - bottom + 20, "text-anchor": "middle", class: "bar-label" }, e.id));
    (SHORT[LANG][e.id] || []).forEach(function (line, k) {
      svg.appendChild(svgEl("text", { x: x + w / 2, y: H - bottom + 37 + k * 14, "text-anchor": "middle", class: "short-label" }, line));
    });
    svg.appendChild(svgEl("text", { x: x + w / 2, y: H - bottom + 69, "text-anchor": "middle", class: "tick" }, "n = " + e.n));
  });
  svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(0), y2: y(0), class: "axis" }));
  svg.appendChild(axisTitle(18, (top + y(0)) / 2, (LANG === "en" ? "Median " : "Median-") + metric + (metric === "AE" ? " (€)" : " (%)")));
  host.appendChild(svg);

  $("#ladder-caption").textContent = tx("ladderCaption", metric);
}

// The sentences under the experiment chart that depend on the data: lot sizes per part and the calculators' sample.
function renderLadderNote(results) {
  var l = results.lots;
  if (l) $("#lots-note").textContent = tx("lotsNote", l);
  var h = results.human;
  if (h && typeof h.n === "number") $("#human-count").textContent = tx("humanCount", h);
}

function setupMetricToggle(results) {
  var buttons = $$("#metric-toggle .button");
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      buttons.forEach(function (b) {
        b.classList.remove("is-selected");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-selected", "true");
      renderLadder(results, btn.dataset.metric);
    });
  });
}

// ------------------------------------------------------------------ CDF + companies
// Line styles of the compared experiments, kept here and not in the data: emphasise the few-shot agent,
// show the zero-shot agent in teal, push the two prompt baselines back into clearly different warm greys
// (the VLM one also dashed), so they stay apart in lightness and pattern, also in black-and-white print.
var COMPARE_STYLE = {
  "1":   { color: "#aaa69f", width: 2.2 },
  "1.1": { color: "#5f5b55", width: 2.2, dash: "6 4" },
  "4":   { color: COLORS.teal, width: 2.6 },
  "5.1": { color: COLORS.petrol, width: 3.8 },
};

function styleOf(item) {
  return COMPARE_STYLE[item.experiment] || { color: item.color || COLORS.soft, width: 2.6 };
}

function renderCdf(results) {
  var host = $("#cdf-chart");
  var W = 560, H = 320, left = 64, right = 128, top = 16, bottom = 48, xmax = results.cdf.x_max;
  var x = function (v) { return left + (W - left - right) * v / xmax; };
  var y = function (v) { return top + (H - top - bottom) * (1 - v); };
  var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": tx("cdfAria") });
  [0, 0.25, 0.5, 0.75, 1].forEach(function (v) {
    svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(v), y2: y(v), class: "grid" }));
    svg.appendChild(svgEl("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, Math.round(v * 100) + PCT));
  });
  svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(0), y2: y(0), class: "axis" }));
  svg.appendChild(svgEl("line", { x1: left, x2: left, y1: y(0), y2: y(1), class: "axis" }));
  for (var t = 0; t <= xmax; t += 50) {
    svg.appendChild(svgEl("text", { x: x(t), y: y(0) + 16, "text-anchor": "middle", class: "tick" }, t + PCT));
  }
  svg.appendChild(svgEl("text", { x: (left + W - right) / 2, y: H - 12, "text-anchor": "middle", class: "axis-title" }, pick(results.cdf, "x_label")));
  svg.appendChild(axisTitle(16, (top + y(0)) / 2, tx("cdfY")));

  // the emphasised line is drawn last, so it lies on top
  var series = results.cdf.series.slice().sort(function (a, b) { return styleOf(a).width - styleOf(b).width; });
  series.forEach(function (s) {
    var st = styleOf(s);
    var d = s.points.map(function (p, i) { return (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1); }).join(" ");
    var path = svgEl("path", { d: d, fill: "none", stroke: st.color, "stroke-width": st.width, "stroke-linejoin": "round" });
    if (st.dash) path.setAttribute("stroke-dasharray", st.dash);
    path.appendChild(svgEl("title", {}, pick(s, "label") + (typeof s.n === "number" ? ", n = " + s.n : "")));
    svg.appendChild(path);
  });

  // direct labels at the line ends instead of a legend, pushed apart where lines end close together
  var gap = 15, floor = y(0) - 4;
  var labels = results.cdf.series.map(function (s) {
    return { s: s, target: y(s.points[s.points.length - 1][1]) + 4 };
  }).sort(function (a, b) { return a.target - b.target; });
  labels.forEach(function (l, i) { l.pos = Math.max(l.target, i ? labels[i - 1].pos + gap : top + 4); });
  for (var i = labels.length - 1; i >= 0; i--) {          // keep them above the x axis
    var limit = i === labels.length - 1 ? floor : labels[i + 1].pos - gap;
    labels[i].pos = Math.min(labels[i].pos, limit);
  }
  labels.forEach(function (l) {
    var st = styleOf(l.s), xEnd = x(xmax);
    svg.appendChild(svgEl("line", { x1: xEnd + 3, x2: xEnd + 10, y1: l.target - 4, y2: l.pos - 4, stroke: st.color, "stroke-width": 1 }));
    var text = svgEl("text", { x: xEnd + 13, y: l.pos, class: "tick legend-text" }, pick(l.s, "label"));
    text.setAttribute("fill", st.width > 3 ? COLORS.petrol : COLORS.ink);
    if (st.width > 3) text.setAttribute("font-weight", "700");
    svg.appendChild(text);
  });
  host.appendChild(svg);

  var fmt = function (v) { return num(v) + PCT; };
  $("#company-cards").innerHTML = '<p class="company-caption">' + tx("companyCaption") + "</p>" +
    results.companies.map(function (c) {
      return '<div class="company-card"><h4>' + pick(c, "name") + "</h4>" + c.bars.map(function (b) {
        var value = typeof b.ape === "number" ? fmt(b.ape) : "";
        return '<div class="company-bar"><em>' + pick(b, "label") + '</em><span class="track"><span class="fill" style="width:' +
          (b.value * 100) + "%;background:" + styleOf(b).color + '"></span></span><b>' + value + "</b></div>";
      }).join("") + "</div>";
    }).join("");
}

// ------------------------------------------------------------------ agent run
// data/run.json comes from scripts/export_run.py. Code, markdown and outputs arrive as escaped,
// pre-rendered HTML; names and labels from the run are set as text.
// Paths inside the exported HTML are relative to the German page; resolved against the site root they also
// work from en/. Fixed German labels in that HTML are switched to English on the English page.
function runHtml(html) { return (html || "").replace(/(src|href)="\.\//g, "$1=\"" + ROOT); }
function localizeRunHtml(root) {
  if (LANG === "en") $$(".run-label, .run-more > summary, .run-price th", root).forEach(function (n) { n.textContent = runLabel(n.textContent); });
}

// The agent's price next to the real price, at the end of the agent run. Written for readers without
// background: one plain sentence as heading, a simple bar chart, one note. The heading follows the largest
// deviation over the quantities, so it stays true when run.json holds another run.
function runResult(run, euroCents) {
  var qs = Object.keys(run.estimates).map(Number).sort(function (a, b) { return a - b; });
  var dev = Math.max.apply(null, qs.map(function (q) { return Math.abs(run.estimates[q] - run.actual[q]) / run.actual[q]; }));
  var box = el("figure", { class: "run-result", id: "run-result", "aria-labelledby": "run-result-h" });
  box.appendChild(el("p", { class: "kicker" })).textContent = tx("resultKicker");
  box.appendChild(el("h3", { class: "title is-5", id: "run-result-h" })).textContent = tx("resultTitle", dev);
  box.appendChild(el("div", { class: "chart rr-chart" })).appendChild(resultChart(run, qs, euroCents));
  box.appendChild(el("figcaption", { class: "chart-note" })).textContent = tx("resultNote");
  return box;
}

// Two bars per quantity, the agent's estimate (petrol) and the real price (soft teal), each with its value on top.
function resultChart(run, qs, euroCents) {
  var W = 560, H = 300, left = 64, right = 12, top = 44, bottom = 36;
  var raw = Math.max.apply(null, qs.map(function (q) { return Math.max(run.estimates[q], run.actual[q]); })) * 1.08;
  var step = niceStep(raw / 4), max = step * Math.ceil(raw / step);
  var y = function (v) { return top + (H - top - bottom) * (1 - v / max); };
  var slot = (W - left - right) / qs.length;
  var series = [[run.estimates, COLORS.petrol, tx("resultAgent")], [run.actual, COLORS.soft, tx("resultActual")]];
  var svg = svgEl("svg", { viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": tx("resultAria") + ": " + qs.map(function (q) {
    return tx("resultPair", q, euroCents(run.estimates[q]), euroCents(run.actual[q]));
  }).join("; ") });

  for (var v = 0; v <= max + 1e-9; v += step) {
    svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(v), y2: y(v), class: "grid" }));
    svg.appendChild(svgEl("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, num(v)));
  }
  qs.forEach(function (q, i) {
    var w = Math.min(56, slot * 0.3), gap = 6, mid = left + slot * (i + 0.5);
    series.forEach(function (s, k) {
      var x = k ? mid + gap / 2 : mid - gap / 2 - w, value = s[0][q];
      var bar = svgEl("rect", { x: x, width: w, y: y(value), height: y(0) - y(value), rx: 4, fill: s[1], class: "bar" });
      bar.appendChild(svgEl("title", {}, s[2] + ", " + tx("resultQty", q) + ": " + euroCents(value)));
      svg.appendChild(bar);
      svg.appendChild(svgEl("text", { x: x + w / 2, y: y(value) - 6, "text-anchor": "middle", class: "value-label" }, euroCents(value)));
    });
    svg.appendChild(svgEl("text", { x: mid, y: H - bottom + 22, "text-anchor": "middle", class: "bar-label" }, tx("resultQty", q)));
  });
  svg.appendChild(svgEl("line", { x1: left, x2: W - right, y1: y(0), y2: y(0), class: "axis" }));
  svg.appendChild(axisTitle(16, (top + y(0)) / 2, tx("resultY")));
  // legend above the plot area
  series.forEach(function (s, k) {
    var x = left + k * 190;
    svg.appendChild(svgEl("rect", { x: x, y: 8, width: 12, height: 12, rx: 3, fill: s[1] }));
    svg.appendChild(svgEl("text", { x: x + 18, y: 18, class: "legend-text" }, s[2]));
  });
  return svg;
}

// A bracket with two arrowheads on the left of the two swapped phase groups. It is measured from the
// rendered headers (centre of "Phase N" to the outer card edge), so it sits exactly at any zoom and
// redraws whenever a group opens, closes or the width changes.
function swapArrow(pair) {
  var svg = svgEl("svg", { class: "run-swap-arrow", "aria-hidden": "true" });
  var path = svg.appendChild(svgEl("path", { class: "run-swap-line" }));
  var heads = [svg.appendChild(svgEl("path", { class: "run-swap-head" })), svg.appendChild(svgEl("path", { class: "run-swap-head" }))];
  pair.appendChild(svg);
  function draw() {
    var groups = $$(":scope > .run-phase", pair);
    if (groups.length < 2 || !pair.offsetParent) return;
    var box = pair.getBoundingClientRect();
    var mid = function (g) { var r = $("summary b", g).getBoundingClientRect(); return Math.round(r.top + r.height / 2 - box.top); };
    var edge = Math.round(groups[0].getBoundingClientRect().left - box.left);  // outer left edge of the cards
    var y1 = mid(groups[0]), y2 = mid(groups[groups.length - 1]);
    var tip = 8, half = 5, x0 = Math.max(3, Math.round(edge * 0.3));
    var rad = Math.max(0, Math.min(12, (y2 - y1) / 2, edge - tip - x0));
    svg.setAttribute("width", edge);
    svg.setAttribute("height", Math.ceil(box.height));
    path.setAttribute("d", "M" + (edge - tip) + " " + y1 + "H" + (x0 + rad) + "Q" + x0 + " " + y1 + " " + x0 + " " + (y1 + rad) +
      "V" + (y2 - rad) + "Q" + x0 + " " + y2 + " " + (x0 + rad) + " " + y2 + "H" + (edge - tip));
    [y1, y2].forEach(function (y, i) {
      heads[i].setAttribute("d", "M" + (edge - tip - 0.5) + " " + (y - half) + "L" + edge + " " + y + "L" + (edge - tip - 0.5) + " " + (y + half) + "Z");
    });
  }
  if (window.ResizeObserver) new ResizeObserver(draw).observe(pair);
  window.addEventListener("resize", draw);
  pair.addEventListener("toggle", draw, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  requestAnimationFrame(draw);
}

function setupRun(run) {
  var nf = num;
  var euroCents = function (v) { return nf(v, 2) + "\u00a0€"; };
  var qty = Object.keys(run.estimates);
  var stats = [
    [run.minutes + " min", tx("statRuntime")],
    [run.tool_calls, tx("statTools")],
    [run.llm_calls, tx("statLlm")],
    [nf(run.tokens_in / 1e6, 1) + tx("million"), tx("statTokensIn")],
    [nf(run.tokens_out / 1e3) + tx("thousand"), tx("statTokensOut")],
    [qty.map(function (q) { return euroCents(run.estimates[q]); }).join(" · "), tx("statPrice", qty)],
  ];
  var statBox = $("#run-stats");
  stats.forEach(function (s, i) {
    var last = i === stats.length - 1;
    // the result card jumps to the comparison chart at the end of the steps
    var card = last ? el("a", { class: "run-stat is-result", href: "#run-result" }) : el("div", { class: "run-stat" });
    if (last) card.addEventListener("click", function () { selectTab(0); });
    card.appendChild(el("b")).textContent = s[0];
    card.appendChild(el("span")).textContent = s[1];
    statBox.appendChild(card);
  });
  var model = el("p", { class: "run-model" });
  model.textContent = tx("model", run);
  statBox.after(model);

  // phase groups with their steps
  var stepsBox = $("#run-steps"), bar = $("#run-phasebar"), total = run.phases[run.phases.length - 1].end;
  // a phase that comes before a lower-numbered one was pulled forward by the agent; the next one was done later
  var pulled = run.phases.map(function (g, i) { var n = run.phases[i + 1]; return !!n && g.phase > n.phase; });
  var swapBox = null, pairBox = null;
  run.phases.forEach(function (g, gi) {
    var mins = (g.end - g.start) / 60;
    var early = pulled[gi], late = gi > 0 && pulled[gi - 1];
    var name = LANG === "en" && PHASES[g.phase] ? PHASES[g.phase][0] : g.name;
    var group = el("details", { class: "run-phase", id: "run-phase-" + g.phase });
    if (gi === 0) group.open = true;
    var sum = el("summary");
    sum.appendChild(el("b")).textContent = "Phase " + g.phase;
    sum.appendChild(el("span", { class: "run-phase-name" })).textContent = name;
    if (early || late) {
      var pill = sum.appendChild(el("span", { class: "run-phase-swap" }));
      pill.textContent = early ? tx("pulled") : tx("later");
      if (early && pick(run, "order_note")) pill.title = pick(run, "order_note");
    }
    sum.appendChild(el("span", { class: "run-phase-meta" })).textContent =
      tx("steps", g.steps.length) + " · " + nf(mins, 1) + " min";
    group.appendChild(sum);
    if (PHASES[g.phase]) group.appendChild(el("p", { class: "run-phase-desc" })).textContent = PHASES[g.phase][1];
    var list = el("ol", { class: "run-steplist" });
    g.steps.forEach(function (s) {
      var item = el("li");
      var step = el("details", { class: "run-step" + (s.failed ? " is-failed" : "") });
      var head = el("summary");
      head.appendChild(el("span", { class: "run-time" })).textContent = s.time;
      head.appendChild(el("span", { class: "run-tool tool-" + s.tool })).textContent = runLabel(s.label);
      head.appendChild(el("code", { class: "run-sum" }, runLabel(s.summary)));
      if (s.failed) head.appendChild(el("span", { class: "run-flag" })).textContent = tx("failed");
      if (s.thumb) head.appendChild(el("img", { class: "run-thumb", src: asset(s.thumb), alt: "", loading: "lazy" }));
      step.appendChild(head);
      var body = el("div", { class: "run-body" });
      if (s.thought) {
        var t = el("details", { class: "run-thought" });
        t.open = s.thought.length < 900;
        t.appendChild(el("summary")).textContent = tx("thought");
        t.appendChild(el("div", {}, runHtml(s.thought)));
        body.appendChild(t);
      }
      body.appendChild(el("div", {}, runHtml(s.body)));
      localizeRunHtml(body);
      step.appendChild(body);
      item.appendChild(step);
      list.appendChild(item);
    });
    group.appendChild(list);
    if (g.closing) {
      var close = el("div", { class: "run-closing" });
      close.appendChild(el("p", { class: "run-label" })).textContent = tx("closing");
      close.appendChild(el("div", {}, runHtml(g.closing)));
      group.appendChild(close);
    }
    // the two swapped groups share a wrapper; CSS draws a bracket with arrowheads between their headers
    if (early) {
      pairBox = el("div", { class: "run-swap-pair", role: "group",
        "aria-label": tx("swapAria", g.phase, run.phases[gi + 1].phase) });
      stepsBox.appendChild(pairBox);
      swapArrow(pairBox);
    }
    (early || late ? pairBox : stepsBox).appendChild(group);

    var grow = Math.max(g.end - g.start, total * 0.012);
    var swapText = early ? tx("swapEarly", run.phases[gi + 1].phase) : late ? tx("swapLate", run.phases[gi - 1].phase) : "";
    var seg = el("button", { class: "run-seg phase-" + g.phase + (early || late ? " is-swapped" : ""), type: "button",
      style: "flex-grow:" + grow.toFixed(1),
      title: "Phase " + g.phase + " · " + name + " · " + nf(mins, 1) + " min" + swapText,
      "aria-label": tx("segAria", g.phase, name, nf(mins, 1), swapText) });
    seg.textContent = g.phase;
    seg.addEventListener("click", function () {
      selectTab(0);
      group.open = true;
      group.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    // the two swapped segments share one wrapper with a bracket and a short note below
    if (early) {
      swapBox = el("span", { class: "run-swap", style: "flex-grow:" + (grow + Math.max(run.phases[gi + 1].end - run.phases[gi + 1].start, total * 0.012)).toFixed(1) });
      swapBox.appendChild(el("span", { class: "run-swap-note", "aria-hidden": "true" })).textContent = tx("swapped");
      bar.appendChild(swapBox);
    }
    (early || late ? swapBox : bar).appendChild(seg);
  });
  if (run.actual) stepsBox.appendChild(runResult(run, euroCents));

  // files: list on the left, the selected file on the right
  var filesBox = $("#run-files"), fileNav = el("div", { class: "run-filelist" }), fileView = el("div", { class: "run-fileview" });
  // one fixed-height frame: header with the file name, one scroll area for every file type
  var fileHead = el("div", { class: "run-filehead", "aria-live": "polite" });
  var fileBody = el("div", { class: "run-filebody", tabindex: "0", role: "region" });
  fileView.appendChild(fileHead);
  fileView.appendChild(fileBody);
  run.files.forEach(function (f, i) {
    var b = el("button", { class: "run-filebtn", type: "button" });
    b.appendChild(el("span")).textContent = f.name;
    b.appendChild(el("small")).textContent = tx("lines", f.lines);
    b.addEventListener("click", function () { showFile(i); });
    fileNav.appendChild(b);
  });
  function showFile(i) {
    $$(".run-filebtn", fileNav).forEach(function (b, k) {
      b.classList.toggle("is-active", k === i);
      b.setAttribute("aria-pressed", k === i ? "true" : "false");
    });
    var f = run.files[i];
    fileHead.innerHTML = "";
    fileHead.appendChild(el("code")).textContent = f.name;
    fileHead.appendChild(el("small")).textContent = tx("finalState") + " · " + tx("lines", f.lines);
    fileBody.className = "run-filebody" + (/\.md$/i.test(f.name) ? "" : " is-code");
    fileBody.setAttribute("aria-label", tx("contentOf", f.name));
    fileBody.innerHTML = "";
    fileBody.appendChild(el("div", {}, runHtml(f.html)));
    localizeRunHtml(fileBody);
    fileBody.scrollTop = 0;
    fileBody.scrollLeft = 0;
  }
  filesBox.appendChild(fileNav);
  filesBox.appendChild(fileView);
  showFile(0);

  // images the agent looked at, in order
  var grid = el("div", { class: "run-gallery" });
  run.images.forEach(function (img) {
    var a = el("a", { class: "run-shot", href: asset(img.src), target: "_blank", rel: "noopener" });
    a.appendChild(el("img", { src: asset(img.src), alt: img.name + tx("viewed"), loading: "lazy" }));
    a.appendChild(el("span")).textContent = img.name + " · " + img.time + " · " + tx("step") + " " + img.step;
    grid.appendChild(a);
  });
  $("#run-images").appendChild(grid);

  // tabs
  var tabs = $$("#run-tabs [role=tab]");
  function selectTab(i) {
    tabs.forEach(function (t, k) {
      t.classList.toggle("is-selected", k === i);
      t.setAttribute("aria-selected", k === i ? "true" : "false");
      t.setAttribute("tabindex", k === i ? "0" : "-1");
      document.getElementById(t.getAttribute("aria-controls")).hidden = k !== i;
    });
  }
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { selectTab(i); }); });
  $("#run-tabs").addEventListener("keydown", function (e) {
    var k = tabs.indexOf(document.activeElement), n = tabs.length;
    var next = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n }[e.key];
    if (k < 0 || next === undefined) return;
    selectTab(next);
    tabs[next].focus();
    e.preventDefault();
  });
}

// ------------------------------------------------------------------ part explorer
// static/images/renderings/examples_topk.json: { "<name>": [["<neighbour name>", cosine], ...] },
// each name has its render at static/images/renderings/<name>.png.
var RENDERINGS = ROOT + "static/images/renderings/";
var SIMILARITY_THRESHOLD = 0.8;   // same cut-off as the few-shot retrieval (experiment 5)

function setupParts(topk) {
  var carousel = $("#parts-carousel");
  var names = Object.keys(topk);
  var render = function (name) { return RENDERINGS + name + ".png"; };
  names.forEach(function (name, i) {
    var btn = el("button", { class: "part-thumb", type: "button", "aria-label": tx("part") + " " + name, "data-index": i });
    btn.appendChild(picture(render(name), ""));
    btn.appendChild(el("span", {}, name));
    var item = el("div", { class: "item" });
    item.appendChild(btn);
    carousel.appendChild(item);
  });

  function show(i) {
    var name = names[i];
    $$(".part-thumb").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.index === String(i) ? "true" : "false"); });
    $("#part-render").innerHTML = '<img src="' + render(name) + '" alt="' + tx("renderOf") + name + '">';
    $("#part-name").textContent = name;
    var refs = $("#part-refs");
    refs.innerHTML = "";
    topk[name].forEach(function (r) {
      var card = el("div", { class: "ref-card" + (r[1] < SIMILARITY_THRESHOLD ? " weak" : "") });
      card.appendChild(picture(render(r[0]), tx("similarPart") + r[0]));
      card.appendChild(el("span", { class: "ref-name" }, r[0]));
      card.appendChild(el("span", {}, "cos " + num(r[1], 2)));
      refs.appendChild(card);
    });
  }
  carousel.addEventListener("click", function (e) {
    var btn = e.target.closest(".part-thumb");
    if (btn) show(+btn.dataset.index);
  });

  bulmaCarousel.attach("#parts-carousel", {
    // loop: both arrows stay visible and the last page wraps to the first, so the strip never gets stuck at an end
    slidesToScroll: 2, slidesToShow: 6, loop: true, infinite: false, pagination: false,
    breakpoints: [{ changePoint: 480, slidesToShow: 2, slidesToScroll: 2 },
                  { changePoint: 768, slidesToShow: 4, slidesToScroll: 2 }],
  });
  // The arrows live inside the clipped slider and would cover the first and last thumbnail.
  // Moved into the outer element they sit in their own gutters; their click handlers move with them.
  $$(".slider-navigation-previous, .slider-navigation-next", carousel).forEach(function (nav) {
    nav.setAttribute("role", "button");
    nav.setAttribute("tabindex", "0");
    nav.setAttribute("aria-label", nav.classList.contains("slider-navigation-next") ? tx("next") : tx("previous"));
    nav.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nav.click(); }
    });
    carousel.appendChild(nav);
  });
  show(0);
}

// ------------------------------------------------------------------ method (b): phases
var PHASES = {
  de: [
    ["Initialisierung", "Sieht sich den Eingabeordner an, hält Plan und Vorgaben fest und macht aus der Vorlage einen eigenen Plan für dieses Teil."],
    ["Sichtung", "Rendert Übersichtsbilder der STEP-Datei und sieht sich jedes an: Bauteilklasse, Features, Aufspannungen auf einer 3- und einer 5-Achs-Maschine."],
    ["Technische Zeichnung", "Rendert die PDF-Seiten und liest Maß-, Form- und Lagetoleranzen sowie Oberflächengüte, jeweils mit einer Konfidenz."],
    ["Geometrie-Extraktion", "Vermisst die B-Rep mit step_2_aag, berechnet eigene Kennzahlen und hält die Werte fest."],
    ["Fertigungsbewertung", "Wählt Maschinen, Aufspannungen und Strategie, benennt die Risiken und bewertet die Gesamtkomplexität von 0 bis 10."],
    ["Referenzbeispiele", "Öffnet erst jetzt die fünf Referenzteile: führt jede Kalkulation aus, vermisst jedes Teil mit demselben Geometrie-Code und hält fest, was sich auf das eigene Teil übertragen lässt, bis zu Minuten je Prozess und einem Preisband."],
    ["Kalkulation", "Berechnet die Kosten je angefragter Menge, ausgehend von der übertragenen Prozesskette; Rüsten zählt als Fixkosten je Los."],
    ["Gesamtlauf", "Führt die ganze Analyse einmal am Stück durch, von der Geometrie bis zum Preis."],
    ["Validierung", "Liest die eigenen Dateien erneut und prüft jede Menge: Die Preise liegen im Band aus Phase 5, oder die Abweichung ist begründet."],
    ["Abschluss", "Gibt genau einmal das Ergebnis ab: einen Stückpreis je angefragter Menge."],
  ],
  en: [
    ["Initialisation", "Looks at the input folder, records the plan and the requirements and turns the template into its own plan for this part."],
    ["Survey", "Renders overview images of the STEP file and looks at each one: part class, features, setups on a 3-axis and a 5-axis machine."],
    ["Technical drawing", "Renders the PDF pages and reads dimensional, form and position tolerances as well as surface finish, each with a confidence."],
    ["Geometry extraction", "Measures the B-rep with step_2_aag, computes its own metrics and records the values."],
    ["Manufacturing assessment", "Chooses machines, setups and strategy, names the risks and rates the overall complexity from 0 to 10."],
    ["Reference examples", "Only now opens the five reference parts: runs each costing, measures each part with the same geometry code and records what carries over to its own part, down to minutes per process and a price band."],
    ["Costing", "Computes the costs per requested quantity, starting from the transferred process chain; setup counts as fixed cost per lot."],
    ["Full run", "Runs the whole analysis once in one go, from the geometry to the price."],
    ["Validation", "Reads its own files again and checks every quantity: the prices lie in the band from phase 5, or the deviation is justified."],
    ["Completion", "Submits the result exactly once: one unit price per requested quantity."],
  ],
}[LANG];

// One tab pattern for (a) and (b): a row of buttons, one description box, roving tabindex,
// arrow keys wrap around, Home and End jump to the ends. The box carries a notch that points at the
// selected button, so it reads as belonging to the row above it.
// The box is as high as its longest description at the current width, so the page below never jumps
// while the tabs change (by hand or by autoplay).
function setupTabs(row, buttons, titleEl, textEl, describe, start, interval) {
  var box = titleEl.closest(".phase-detail"), current = start;
  function placeNotch() {
    var b = buttons[current].getBoundingClientRect(), r = box.getBoundingClientRect();
    box.style.setProperty("--notch-x", Math.round(b.left + b.width / 2 - r.left) + "px");
  }
  function fill(i) {
    var d = describe(i);
    titleEl.textContent = d[0];
    textEl.textContent = d[1];
  }
  // Writes every description once and keeps the tallest height; nothing is painted in between.
  // Measured with subpixels and rounded up: offsetHeight rounds 158.47 down to 158, and the longest text
  // would still push the page by half a pixel.
  function reserveHeight() {
    if (!box.offsetWidth) return;   // hidden (panel c starts collapsed): measured once it is shown
    box.style.minHeight = "";
    var tallest = 0;
    buttons.forEach(function (b, k) { fill(k); tallest = Math.max(tallest, box.getBoundingClientRect().height); });
    fill(current);
    box.style.minHeight = Math.ceil(tallest) + "px";
  }
  function show(i) {
    current = i;
    buttons.forEach(function (b, k) {
      b.setAttribute("aria-selected", k === i ? "true" : "false");
      b.setAttribute("tabindex", k === i ? "0" : "-1");
    });
    fill(i);
    placeNotch();
  }
  row.addEventListener("click", function (e) {
    var k = buttons.indexOf(e.target.closest("[role=tab]"));
    if (k >= 0) show(k);
  });
  row.addEventListener("keydown", function (e) {
    var k = buttons.indexOf(e.target.closest("[role=tab]")), n = buttons.length;
    var next = { ArrowRight: (k + 1) % n, ArrowLeft: (k + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (k < 0 || next === undefined) return;
    show(next);
    buttons[next].focus();
    e.preventDefault();
  });
  window.addEventListener("resize", placeNotch);
  show(start);
  autoplay(row, buttons, show, function () { return current; }, interval);

  // Measure again when the line breaks can change: the box gets another width (window, panel shown),
  // the play/pause button next to the title changes its width, or the web fonts arrive.
  var toggle = box.querySelector(".autoplay-toggle"), widths = "";
  function remeasure() {
    var now = box.offsetWidth + "/" + (toggle ? toggle.offsetWidth : 0);
    if (now === widths) return;   // only a height change (our own min-height): nothing to do
    widths = now;
    reserveHeight();
  }
  if ("ResizeObserver" in window) {
    var observer = new ResizeObserver(remeasure);
    observer.observe(box);
    if (toggle) observer.observe(toggle);
  } else {
    window.addEventListener("resize", remeasure);
  }
  if (document.fonts) document.fonts.ready.then(function () { widths = ""; remeasure(); });
  remeasure();
}

// Auto-advance, so the row reads as something to click and readers who never click still see every step.
// Rows start at the first step and advance once they are mostly in view, one step per `interval` ms, with a
// progress bar under the active button. Row out of view: pause, then it goes on. Click, keyboard or the pause
// button: it stops and stays there until the visitor presses play. No pause on hover: after scrolling with
// the wheel the pointer usually rests on the panel, and the row would never move.
// It also runs with prefers-reduced-motion (decided by Tim); the pause button is the way to stop it.
function autoplay(row, buttons, show, current, interval) {
  if (!("IntersectionObserver" in window)) return;
  var hint = row.closest(".panel-lite").querySelector(".tab-hint");
  var playing = true, visible = false, timer = null, ticking = null;
  var toggle = el("button", { class: "autoplay-toggle", type: "button" });
  hint.parentNode.insertBefore(toggle, hint);

  function target(i) { return buttons[i].querySelector("b") || buttons[i]; }
  function halt() {
    clearTimeout(timer);
    if (ticking) ticking.classList.remove("is-ticking");
    ticking = null;
  }
  function run() {
    halt();
    toggle.innerHTML = playing ? ICONS.pause + " " + tx("pause") : ICONS.play + " " + tx("play");
    toggle.setAttribute("aria-label", playing ? tx("pauseAria") : tx("playAria"));
    if (!playing || !visible) return;
    ticking = target(current());
    ticking.style.setProperty("--tick", interval + "ms");
    ticking.classList.add("is-ticking");
    timer = setTimeout(function () { show((current() + 1) % buttons.length); run(); }, interval);
  }
  function stop() { playing = false; run(); }

  toggle.addEventListener("click", function () { playing = !playing; run(); });
  row.addEventListener("click", stop);
  row.addEventListener("keydown", stop);
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    run();
  }, { threshold: 0.6 }).observe(row);
  run();
}

function setupPhases() {
  var row = $("#phase-row");
  PHASES.forEach(function (p, i) {
    var btn = el("button", {
      class: "phase-btn" + (i === 5 ? " is-key" : ""), type: "button", role: "tab",
      "aria-label": "Phase " + i + ": " + p[0], "aria-controls": "phase-detail",
    });
    btn.textContent = i;
    row.appendChild(btn);
  });
  setupTabs(row, $$(".phase-btn", row), $("#phase-title"), $("#phase-text"), function (i) {
    return ["Phase " + i + " · " + PHASES[i][0], PHASES[i][1]];
  }, 0, 5000);
}

// ------------------------------------------------------------------ method (a): experiment matrix
// Inputs per experiment, numbered as in the repo and in MLflow. Rows are ordered by the experiment that
// first uses them, so the "first use" markers run down the diagonal: STEP as text (pasted into the prompt),
// drawing, metadata, GEPA-optimised prompt, STEP via code (the agent opens the same file and analyses and
// renders it with OCP code), few-shot references, Qwen3.8 27B. 2.1 and 3.1 add nothing that is new
// overall (they are the drawing counterparts of 2 and 3), so they carry no marker.
var LADDER = [
  { id: "1", inputs: [1, 0, 0, 0, 0, 0, 0], first: 0,
    de: ["STEP-Text", "Die rohe STEP-Datei als Text in einem einzigen Prompt, ohne weiteren Kontext."],
    en: ["STEP text", "The raw STEP file as text in a single prompt, without further context."] },
  { id: "1.1", inputs: [0, 1, 0, 0, 0, 0, 0], first: 1,
    de: ["Zeichnung", "Nur die technische Zeichnung als Seitenbilder, ohne weiteren Kontext."],
    en: ["Drawing", "Only the technical drawing as page images, without further context."] },
  { id: "2", inputs: [1, 0, 1, 0, 0, 0, 0], first: 2,
    de: ["STEP-Text + Metadaten", "Wie 1, dazu Werkstoff, die Prozesse der Firma mit Stundensätzen und der Freitext-Hinweis aus dem Angebot."],
    en: ["STEP text + metadata", "As 1, plus the material, the company's processes with hourly rates and the free-text note from the quote."] },
  { id: "2.1", inputs: [0, 1, 1, 0, 0, 0, 0], first: -1,
    de: ["Zeichnung + Metadaten", "Wie 1.1, dazu dieselben Metadaten wie in 2."],
    en: ["Drawing + metadata", "As 1.1, plus the same metadata as in 2."] },
  { id: "3", inputs: [1, 0, 1, 1, 0, 0, 0], first: 3,
    de: ["Prompt-Optimierung (GEPA)", "Wie 2, aber mit einem System-Prompt, den GEPA automatisch optimiert hat: Das Verfahren verbessert den Prompt schrittweise anhand der eigenen Fehler."],
    en: ["Prompt optimisation (GEPA)", "As 2, but with a system prompt that GEPA optimised automatically: the method improves the prompt step by step from its own errors."] },
  { id: "3.1", inputs: [0, 1, 1, 1, 0, 0, 0], first: -1,
    de: ["Prompt-Optimierung (GEPA), Zeichnung", "Wie 2.1, mit einem per GEPA optimierten System-Prompt."],
    en: ["Prompt optimisation (GEPA), drawing", "As 2.1, with a system prompt optimised by GEPA."] },
  { id: "4", inputs: [0, 1, 1, 0, 1, 0, 0], first: 4,
    de: ["Sandbox-Agent", "Ein Agent in einer Sandbox bekommt dieselbe STEP-Datei, öffnet sie aber selbst: Er analysiert und rendert sie mit OCP-Code, liest die Zeichnung und bekommt die Metadaten. Noch ohne Referenzteile (Zero-Shot)."],
    en: ["Sandbox agent", "An agent in a sandbox gets the same STEP file but opens it itself: it analyses and renders it with OCP code, reads the drawing and gets the metadata. Still without reference parts (zero-shot)."] },
  { id: "5", inputs: [0, 1, 1, 0, 1, 1, 0], first: 5,
    de: ["Few-Shot-Agent", "Wie 4, dazu die fünf geometrisch ähnlichsten Teile, die die Firma bereits kalkuliert hat, jedes mit seiner Kalkulation. Modell: Qwen3.6 27B."],
    en: ["Few-shot agent", "As 4, plus the five geometrically most similar parts the company has already costed, each with its costing. Model: Qwen3.6 27B."] },
  { id: "5.1", inputs: [0, 1, 1, 0, 1, 1, 1], first: 6,
    de: ["Stärkeres Modell", "Wie 5, mit Qwen3.8 27B statt Qwen3.6 27B."],
    en: ["Stronger model", "As 5, with Qwen3.8 27B instead of Qwen3.6 27B."] },
];
var LADDER_INPUTS = {
  de: ["STEP-Datei als Text", "Zeichnung", "Metadaten", "per GEPA optimierter Prompt",
       "STEP-Datei per OCP-Code analysiert", "Few-Shot-Referenzteile", "Qwen3.8 27B"],
  en: ["STEP file as text", "Drawing", "Metadata", "Prompt optimised by GEPA",
       "STEP file analysed with OCP code", "Few-shot reference parts", "Qwen3.8 27B"],
}[LANG];

function setupLadder() {
  var row = $("#ladder-row");
  if (!row) return;
  LADDER.forEach(function (x) {
    var used = LADDER_INPUTS.map(function (name, r) { return x.inputs[r] ? name + (r === x.first ? tx("firstUse") : "") : ""; })
      .filter(Boolean).join(", ");
    var btn = el("button", {
      class: "ladder-col", type: "button", role: "tab", "aria-controls": "ladder-detail",
      "aria-label": tx("experiment") + " " + x.id + ": " + used,
    });
    btn.appendChild(el("b", {}, x.id));
    x.inputs.forEach(function (on, r) {
      btn.appendChild(el("i", { class: "dot " + (on ? (r === x.first ? "is-new" : "is-used") : "is-off") }));
    });
    row.appendChild(btn);
  });
  setupTabs(row, $$(".ladder-col", row), $("#ladder-title"), $("#ladder-text"), function (i) {
    return [tx("experiment") + " " + LADDER[i].id + " · " + LADDER[i][LANG][0], LADDER[i][LANG][1]];
  }, 0, 3500);
}

// ------------------------------------------------------------------ optional images
// Images marked data-optional (the funding logos) disappear instead of showing a broken icon while the
// file is missing; a block whose images are all missing disappears with them.
function hideMissing(img) {
  img.hidden = true;
  var group = img.parentElement;
  if (group && !$$("img[data-optional]", group).some(function (i) { return !i.hidden; })) group.hidden = true;
}

function setupOptionalImages() {
  $$("img[data-optional]").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) hideMissing(img);
    else img.addEventListener("error", function () { hideMissing(img); });
  });
}

// ------------------------------------------------------------------ navigation
function setupNav() {
  var burger = $(".navbar-burger"), menu = $("#site-menu");
  if (!burger || !menu) return;
  var setOpen = function (open) {
    burger.classList.toggle("is-active", open);
    menu.classList.toggle("is-active", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  };
  burger.addEventListener("click", function () { setOpen(!menu.classList.contains("is-active")); });
  var links = $$(".navbar-menu a[href^='#']");
  links.forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });

  if (!("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  // "Ergebnisse" stays highlighted for both results sections
  var owner = function (id) { return id === "verteilung" ? "ergebnisse" : id; };
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove("is-current"); a.removeAttribute("aria-current"); });
      var link = byId[owner(entry.target.id)];
      if (link) { link.classList.add("is-current"); link.setAttribute("aria-current", "true"); }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("section[id]").forEach(function (sec) { observer.observe(sec); });
}

// ------------------------------------------------------------------ language switch
// The links to the other language are plain links, so they work without JavaScript too. Both pages use the
// same section ids, so on click the link takes the reader to the section they are reading.
function setupLangSwitch() {
  $$(".lang-switch").forEach(function (a) {
    a.addEventListener("click", function () {
      var current = $$("section[id]").filter(function (s) { return s.getBoundingClientRect().top <= window.innerHeight * 0.45; }).pop();
      a.href = a.href.split("#")[0] + (current && current.id !== "top" ? "#" + current.id : "");
    });
  });
}

// ------------------------------------------------------------------ show more
// A button that shows or hides the elements named in aria-controls, so hidden panels stay in their grid.
// Hidden tab rows have no size, so a resize event lets them place their notch once they appear.
function setupMoreToggles() {
  $$(".more-toggle").forEach(function (btn) {
    var targets = btn.getAttribute("aria-controls").split(" ").map(function (id) { return document.getElementById(id); });
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      targets.forEach(function (t) { t.hidden = !open; });
      window.dispatchEvent(new Event("resize"));
    });
  });
}

// ------------------------------------------------------------------ boot
document.addEventListener("DOMContentLoaded", function () {
  setupOptionalImages();
  setupNav();
  setupLangSwitch();
  renderHero();
  setupPhases();
  setupLadder();
  setupMoreToggles();

  Promise.all([getJSON(ROOT + "data/results.json"), getJSON(ROOT + "data/run.json"), getJSON(RENDERINGS + "examples_topk.json")])
    .then(function (data) {
      var results = data[0];
      renderKeyNumbers(results);
      renderLadder(results, "APE");
      renderLadderNote(results);
      setupMetricToggle(results);
      renderCdf(results);
      setupRun(data[1]);
      setupParts(data[2]);
    })
    .catch(function () {
      $("#ladder-chart").innerHTML = '<p class="muted">' + tx("loadError") + "</p>";
    });

});
