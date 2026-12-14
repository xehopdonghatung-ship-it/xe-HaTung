import { routePath } from "./route-seo.js";
import { airport, city, fares, quoteMoney as money, norm, alias, txt } from "./common.js";

export const pageSize = 4;
const bay = "Vĩnh Hy",
  beach = "Ninh Chữ";
export const origins = [airport, city, bay, "Nha Trang", beach];
const priority = [
  [airport, city],
  [city, airport],
  [airport, bay],
  [bay, airport],
  [airport, beach],
  [beach, airport],
  [city, bay],
  [bay, city],
];
const rank = ([from, to]) => {
  const index = priority.findIndex(([a, b]) => a === from && b === to);
  return index < 0 ? priority.length : index;
};
// Preserve the original fare indices that the booking form uses.
const index = fares
  .map(([from, to], id) => ({
    id,
    from,
    to,
    a: alias(from),
    b: alias(to),
    rank: rank(fares[id]),
  }))
  .sort(
    (x, y) =>
      x.rank - y.rank ||
      x.to.localeCompare(y.to, "vi") ||
      x.from.localeCompare(y.from, "vi"),
  );
const matches = (name, q) => q.split(" ").every((w) => name.includes(w));
export function routes(group = "featured", query = "") {
  const q = norm(query).replace(/^tu /, "");
  const scoped = origins.includes(group);
  const results = scoped ? index.filter((r) => r.from === group) : index;
  if (!q) return group === "featured" ? results.slice(0, pageSize) : results;
  const parts = q.split(/ (?:di|den|toi) /);
  if (parts.length === 2)
    return results.filter(
      (r) => matches(r.a, parts[0]) && matches(r.b, parts[1]),
    );
  const clean = q.replace(/^(di|den|toi) /, "");
  if (scoped || clean !== q) return results.filter((r) => matches(r.b, clean));
  const starts = (s) => clean === norm(s) || clean.startsWith(norm(s) + " ");
  const score = (r) => (starts(r.from) ? 0 : starts(r.to) ? 1 : 2);
  return results
    .filter((r) => matches(r.a + " " + r.b, clean))
    .sort((x, y) => score(x) - score(y));
}
const short = (place) => (place === airport ? "SB Cam Ranh" : place);
export const placeholder = (group) =>
  origins.includes(group)
    ? "Tìm điểm đến từ " + short(group)
    : `Tìm trong ${fares.length} tuyến xe`;
const action = (key, label, disabled = false) =>
  `<button type="button" data-list="${key}" ${disabled ? "disabled" : ""}>${label}</button>`;
function row({ id, from, to }, scoped, interactive) {
  const name = scoped
    ? `<div class="hp-dest"><i aria-hidden="true">→</i>${txt(to)}</div>`
    : `<div class="hp-trip"><span>${txt(short(from))}</span><b>${txt(short(to))}</b></div>`;
  return `<tr><th scope="row">${name}${routePath(from,to) ? `<a class="hp-route-detail" href="${routePath(from,to)}">Xe ${txt(from)} đi ${txt(to)}</a>` : ""}</th>${[5, 7]
    .map((car, k) => {
      const price = money(fares[id][k + 2]);
      if (!interactive) return `<td>${price}</td>`;
      return `<td><button class="hp-fare" data-route="${id}" data-car="${car}" aria-label="Đặt xe ${car} chỗ từ ${txt(from)} đi ${txt(to)}, ${price}">${price}<span>Đặt xe ngay</span></button></td>`;
    })
    .join("")}</tr>`;
}
function table(list, title, group, interactive = true) {
  const scoped = origins.includes(group);
  return `<table class="hp-table" aria-label="Giá tham khảo một chiều${scoped ? " từ " + txt(group) : ""}"><thead><tr><th scope="col">${title}</th><th scope="col">Xe 5 chỗ</th><th scope="col">Xe 7 chỗ</th></tr></thead><tbody>${list.map((r) => row(r, scoped, interactive)).join("")}</tbody></table>`;
}
export function farePage(group = "featured", query = "", start = 0) {
  const list = routes(group, query),
    total = list.length,
    scoped = origins.includes(group);
  const featured = group === "featured" && !norm(query);
  const more = `Tìm trong cả ${fares.length} tuyến`;
  if (!total)
    return `<p class="hp-empty">Chưa có giá cho tuyến này.</p>${scoped ? action("broaden", more) : action("clear", "Xóa tìm kiếm")}`;
  const title = featured
    ? "Tuyến nổi bật"
    : scoped
      ? "Điểm đến"
      : norm(query)
        ? total + " tuyến"
        : "Tất cả tuyến";
  let nav = action("featured", "← Về tuyến nổi bật");
  if (featured) nav = action("all", `Xem tất cả ${fares.length} tuyến →`);
  else if (total > pageSize)
    nav = `<div class="hp-pager">${action("prev", "‹ Trước", start === 0)}<span>${start + 1}–${Math.min(total, start + pageSize)} / ${total} tuyến</span>${action("next", "Tiếp ›", start + pageSize >= total)}</div>`;
  return table(list.slice(start, start + pageSize), title, group) + nav;
}
export function farePicker(icon) {
  const groups = ["featured", ...origins]
    .map((g) => {
      const hot = g === "featured";
      const label = hot
        ? icon("star") + "Nổi bật"
        : g === airport
          ? '<span class="hp-long">Sân bay Cam Ranh</span><span class="hp-short">SB Cam Ranh</span>'
          : txt(g);
      return `<button class="hp-group" data-group="${txt(g)}" aria-pressed="${hot}" aria-label="${hot ? "Tuyến nổi bật" : "Đón từ " + txt(g)}, ${routes(g).length} tuyến"><span>${label}</span><small>${routes(g).length} tuyến</small></button>`;
    })
    .join("");
  return `<div class="hp">
    <div class="hp-head"><div class="hp-inner">
      <div class="hp-title"><h1>Bảng giá tham khảo</h1><span>${fares.length} tuyến · Một chiều</span></div>
      <div class="hp-search">${icon("search")}<input id="q" class="hp-query" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" spellcheck="false" aria-label="${placeholder()}" placeholder="${placeholder()}"><button class="hp-clear" data-list="clear" aria-label="Xóa tìm kiếm" hidden>${icon("x")}</button></div>
    </div></div>
    <div class="hp-inner hp-main">
      <h2 class="hp-label">Chọn điểm đón</h2>
      <div class="hp-groups" role="group" aria-label="Chọn điểm đón hoặc xem tuyến nổi bật">${groups}</div>
      <div id="results" class="hp-output" aria-live="polite" aria-atomic="true">${farePage()}</div>
      <noscript><style>.hp-search,.hp-groups,.hp-label,#results{display:none}</style><p>Gọi <a href="tel:+84522037037">0522 037 037</a> để đặt xe hoặc bật JavaScript để đặt trực tuyến.</p>${table(index, "Tuyến xe", "all", false)}</noscript>
    </div></div>`;
}
