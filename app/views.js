// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page.

import { VERDICTS, usd, percentOff, saved, checkedAt } from "./verdict.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function badge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}">${v.label}</span>`;
}

export function card(d) {
  return `<article class="card">
  <div class="card-top">${badge(d)}<span class="pct">-${percentOff(d)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">Save ${usd(saved(d))}</p>
  <p class="meta">Checked ${checkedAt(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &nearr;</a>
  <a class="btn ghost" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

function chipRow(label, items, active, param) {
  const chips = items
    .map(
      (it) =>
        `<button type="button" class="chip${it === active ? " on" : ""}" data-param="${param}" data-value="${escape(it)}">${escape(it)}</button>`,
    )
    .join("");
  return `<div class="chiprow"><span class="chiplabel">${label}</span>${chips}</div>`;
}

export function list(deals, state, counts) {
  const { query, category, store, minOff, sort } = state;
  const cats = ["All", ...counts.categories];
  const stores = ["All", ...counts.stores];
  const top = deals.filter((d) => d.verdict === "new-low");
  // The picks are the unfiltered new lows: hide them while a filter or a
  // search is active, so a filtered view shows only what matches.
  const filtering = query !== "" || category !== "All" || store !== "All" || minOff > 0;
  const picks = filtering
    ? ""
    : `<section class="picks">
  <h2>New lows — the sharpest prices of the season</h2>
  <div class="grid picks-grid">${top.map(card).join("")}</div>
</section>`;
  return `<section class="hero">
  <h1>Black Friday, checked deal by deal.</h1>
  <p class="lede">${counts.total} deals from ${counts.stores.length} stores, each price read on
  27 Nov 2026. Up to ${counts.maxOff}% off — <strong>$${counts.totalSaved.toLocaleString("en-US")} saved</strong>
  if you bought one of each. Every card carries an honest verdict: a new low, a strong deal, or a routine sale.</p>
</section>
<section class="controls">
  <label class="search">Search <input type="search" id="q" value="${escape(query)}" placeholder="AirPods, TV, LEGO&hellip;"></label>
  ${chipRow("Category", cats, category, "category")}
  ${chipRow("Store", stores, store, "store")}
  <div class="selects">
    <label>Min. discount
      <select id="minoff">
        ${[0, 30, 40, 50, 60].map((n) => `<option value="${n}"${minOff === n ? " selected" : ""}>${n === 0 ? "Any" : n + "% or more"}</option>`).join("")}
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="off"${sort === "off" ? " selected" : ""}>Biggest % off</option>
        <option value="saved"${sort === "saved" ? " selected" : ""}>Most dollars saved</option>
        <option value="price"${sort === "price" ? " selected" : ""}>Lowest price</option>
        <option value="az"${sort === "az" ? " selected" : ""}>A to Z</option>
      </select>
    </label>
  </div>
  <p class="count" id="count"></p>
</section>
${picks}
<section>
  <h2>All deals</h2>
  <div class="grid" id="grid"></div>
  <p class="empty" id="empty" hidden>No deal matches. Loosen a filter or clear the search.</p>
</section>`;
}

export function gridRows(deals) {
  return deals.map(card).join("");
}

export function deal(d, others) {
  const v = VERDICTS[d.verdict];
  const compare =
    others && others.length > 1
      ? `<h2>Same product, other stores</h2>
<table class="compare">
  <thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr></thead>
  <tbody>${others
    .map(
      (o) => `<tr${o.id === d.id ? ' class="here"' : ""}>
    <td>${escape(o.store)}${o.id === d.id ? " (this one)" : ""}</td>
    <td><strong>${usd(o.price)}</strong></td>
    <td><s>${usd(o.was)}</s></td>
    <td>-${percentOff(o)}%</td>
    <td><a href="${escape(o.url)}" target="_blank" rel="noopener">View &nearr;</a></td>
  </tr>`,
    )
    .join("")}</tbody>
</table>`
      : "";
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">${badge(d)}<span class="pct">-${percentOff(d)}%</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="store">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save">You save ${usd(saved(d))} (${percentOff(d)}% off the usual price)</p>
  <div class="evidence"><strong>Verdict: ${v.label}.</strong> ${escape(d.evidence)}</div>
  <dl>
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} &nearr;</a></p>
</article>
${compare}`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
