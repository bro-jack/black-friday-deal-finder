// Friday Vault: routes, search, filters and sorting. All state lives in the
// URL (query params for the list, a hash route for a deal), so any view can
// be linked to — and screenshotted — directly.
//
//   #/                                   the list (all deals)
//   #/?q=airpods&cat=Audio&store=Amazon&min=50&sort=off
//   #/deal/<id>                          one deal
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, compareGroups } from "./data.js";
import { list, gridRows, deal, missing } from "./views.js";
import { percentOff, saved } from "./verdict.js";

const app = document.getElementById("app");

const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
const STORES = [...new Set(deals.map((d) => d.store))].sort();
const COUNTS = {
  total: deals.length,
  stores: STORES,
  categories: CATEGORIES,
  maxOff: Math.max(...deals.map(percentOff)),
  totalSaved: Math.round(deals.reduce((s, d) => s + saved(d), 0)),
};

function readState() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query || "");
  return {
    path: path || "",
    query: params.get("q") || "",
    category: params.get("cat") || "All",
    store: params.get("store") || "All",
    minOff: Number(params.get("min") || 0),
    sort: params.get("sort") || "off",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minOff) params.set("min", String(state.minOff));
  if (state.sort !== "off") params.set("sort", state.sort);
  const qs = params.toString();
  history.replaceState(null, "", "#/" + (qs ? "?" + qs : ""));
}

function applyFilters(state) {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (state.category === "All" || d.category === state.category) &&
      (state.store === "All" || d.store === state.store) &&
      percentOff(d) >= state.minOff &&
      (q === "" || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)),
  );
  const by = {
    off: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    saved: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  }[state.sort] || ((a, b) => percentOff(b) - percentOff(a));
  return shown.sort(by);
}

function renderList(state) {
  document.title = "Friday Vault — Real Black Friday Deals, Checked Today";
  app.innerHTML = list(deals, state, COUNTS);
  const grid = app.querySelector("#grid");
  const empty = app.querySelector("#empty");
  const count = app.querySelector("#count");

  const refresh = () => {
    const shown = applyFilters(state);
    grid.innerHTML = gridRows(shown);
    empty.hidden = shown.length !== 0;
    count.textContent = `${shown.length} of ${deals.length} deals`;
  };

  app.querySelector("#q").addEventListener("input", (e) => {
    state.query = e.target.value;
    writeState(state);
    refresh();
  });
  app.querySelector("#minoff").addEventListener("change", (e) => {
    state.minOff = Number(e.target.value);
    writeState(state);
    refresh();
  });
  app.querySelector("#sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    writeState(state);
    refresh();
  });
  app.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const param = chip.dataset.param;
      const value = chip.dataset.value;
      if (param === "category") state.category = value;
      if (param === "store") state.store = value;
      app
        .querySelectorAll(`.chip[data-param="${param}"]`)
        .forEach((c) => c.classList.toggle("on", c === chip));
      writeState(state);
      refresh();
    });
  });
  refresh();
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const match = state.path.match(/^deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    if (!found) {
      document.title = "Not found | Friday Vault";
      app.innerHTML = missing();
    } else {
      document.title = `${found.title} | Friday Vault`;
      const group = Object.values(compareGroups).find((ids) => ids.includes(found.id));
      const others = group ? group.map((id) => deals.find((d) => d.id === id)) : null;
      app.innerHTML = deal(found, others);
    }
  } else {
    renderList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
