import { routePath, routeLinks } from "./route-seo.js";
import { farePicker } from "./fare-table.js";
import { fares, quoteMoney as money, airport, city, txt, maps } from "./common.js";
export const I = (n) =>
  `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const call = `<a class="call" href="tel:+84522037037">${I("phone")} Gọi ngay</a>`;
export const zalo = `<a class="line" href="https://zalo.me/0522037037" target="_blank" rel="noopener">${I("message-circle")} Nhắn Zalo</a>`;
export const header = `<header><div class="row wrap"><a href="/" class="brand"><img src="/img/icon-192.png" alt="" width="46" height="46"><span>HÀ TÙNG<small>XE HỢP ĐỒNG</small></span></a><nav class="wide"><a href="/">Trang chủ</a><a href="/bang-gia">Bảng giá</a><a href="/dich-vu">Dịch vụ</a><a href="/#help">Hỗ trợ</a></nav><div class="actions">${call}<button class="icon" data-act="menu" aria-label="Mở trình đơn">${I("menu")}</button></div></div></header>`;
export const nav = `<nav class="dock">${[
  ["/", "house", "Trang chủ"],
  ["/bang-gia", "tag", "Bảng giá"],
  ["/#trips", "car-front", "Chuyến đi"],
  ["/#help", "headset", "Hỗ trợ"],
]
  .map(
    ([href, i, label], k) =>
      `<a href="${href}" data-tab="${k}">${I(i)}${label}</a>`,
  )
  .join("")}</nav>`;
export const linkMap = (a, b) =>
  `<a class="link" href="${txt(maps(a, b))}" target="_blank" rel="noopener noreferrer">${I("map")} Google Maps ${I("external-link")}</a>`;
export const lead = (label, back = "back") =>
  `<div class="lead"><div class="wrap"><button class="icon" data-act="${back}" aria-label="Quay lại">${I("arrow-left")}</button><h1>${label}</h1></div></div>`;
export const quick = [[airport,city],[city,airport],[airport,"Vĩnh Hy"],["Vĩnh Hy",airport],[airport,"Ninh Chữ"],[city,"Vĩnh Hy"]].map(([a,b])=>fares.findIndex(r=>r[0]===a&&r[1]===b)).filter(i=>i>=0);
export const faq = [
  [
    "Xe sân bay Cam Ranh đi Phan Rang giá bao nhiêu?",
    "Giá tham khảo một chiều là 500.000đ cho xe 5 chỗ và 600.000đ cho xe 7 chỗ. Chọn ngày giờ và gửi yêu cầu để Hà Tùng xác nhận điểm đón, giá và lịch xe.",
  ],
  [
    "Đón khách ở Ninh Chữ hoặc Vĩnh Hy được không?",
    "Có. Từ Ninh Chữ đi sân bay Cam Ranh, xe 5 chỗ giá tham khảo 500.000đ, xe 7 chỗ giá 600.000đ. Từ Vĩnh Hy, giá tham khảo lần lượt là " +
      money(fares.find(r=>r[0]==="Vĩnh Hy"&&r[1]===airport)[2]) +
      " và " +
      money(fares.find(r=>r[0]==="Vĩnh Hy"&&r[1]===airport)[3]) +
      ".",
  ],
  [
    "Làm sao đặt xe đi du lịch hoặc khứ hồi?",
    "Chọn điểm đón và điểm đến. Nếu đi hai chiều, chọn Khứ hồi rồi nhập cả giờ về. Với hành trình nhiều điểm, hãy ghi lịch trình ở phần ghi chú để Hà Tùng báo giá.",
  ],
  [
    "Khi nào chuyến đi được xác nhận?",
    "Sau khi nhận yêu cầu, Hà Tùng gọi lại để chốt lịch và giá. Xem trạng thái trong Chuyến đi hoặc gọi 0522 037 037.",
  ],
];
export const questions = `<section><h2>Khách thường hỏi</h2>${faq.map(([q, a]) => `<details><summary>${q}${I("chevron-down")}</summary><p>${a}</p></details>`).join("")}</section>`;
export const footer = `<footer><strong>Hà Tùng Xe Hợp Đồng</strong><p>Xe riêng đưa đón sân bay và du lịch tại Phan Rang, Khánh Hòa, Lâm Đồng, Bình Thuận và các khu vực lân cận.</p><p>62/1 Hải Thượng Lãn Ông, TDP 21, phường Phan Rang, Khánh Hòa</p><a href="tel:+84522037037">0522 037 037</a> · <a href="/bao-mat">Bảo mật</a> · <a href="/dieu-khoan">Điều khoản</a> · <a href="/dich-vu">Dịch vụ</a> · <a href="/gioi-thieu">Về Hà Tùng</a> · <a href="/#install">Cài ứng dụng</a><p><a href="https://www.facebook.com/hatungxehopdong" target="_blank" rel="noopener noreferrer">Facebook Hà Tùng</a> · <a href="https://www.tiktok.com/@h.tng.xe.hp.ng" target="_blank" rel="noopener noreferrer">TikTok Hà Tùng</a> · <a href="https://maps.google.com/maps?cid=11857628368154326975" target="_blank" rel="noopener noreferrer">Google Maps Phan Rang</a></p></footer>`;
export const photos = `<section class="dest"><div class="row"><h2>Điểm đến nổi bật</h2><a class="link" href="/bang-gia">Xem tất cả ${I("chevron-right")}</a></div><div class="places">${[
  ["vinh-hy", "Vĩnh Hy", fares.findIndex(r=>r[0]===city&&r[1]==="Vĩnh Hy")],
  ["da-lat", "Đà Lạt", fares.findIndex(r=>r[0]===city&&r[1]==="Đà Lạt")],
  ["mui-ne", "Mũi Né", fares.findIndex(r=>r[0]===city&&r[1]==="Mũi Né")],
]
  .map(
    ([p, n, id]) =>
      `<button data-route="${id}" aria-label="Xem giá Phan Rang đi ${n}"><img src="/img/${p}.webp" width="380" height="320" loading="lazy" decoding="async" alt="Điểm đến ${n}"><b>${n}</b></button>`,
  )
  .join("")}</div></section>`;
export const priceRows = (rows) =>
  rows
    .map(
      (r, index) =>
        `<article class="fare"${index >= 5 ? ' hidden data-extra-fare' : ''}><b>${r[0]} ${I("arrow-right")} ${r[1]}</b><div>${[5, 7].map((c, j) => `<button data-route="${fares.indexOf(r)}" data-car="${c}" aria-label="Đặt xe ${c} chỗ từ ${r[0]} đi ${r[1]}, ${money(r[j + 2])}"><span>${c} chỗ <strong>${money(r[j + 2])}</strong></span><em>Đặt xe ngay ${I("chevron-right")}</em></button>`).join("")}</div>${routePath(r[0],r[1]) ? `<a class="route-detail" href="${routePath(r[0],r[1])}">Giá xe ${r[0]} đi ${r[1]}</a>` : ""}</article>`,
    )
    .join("");
export function times(prefix = "") {
  return `<div class="times">${["date", "time"]
    .map((t, i) => {
      let title = prefix
        ? i
          ? "Giờ về"
          : "Ngày về"
        : i
          ? "Giờ đón"
          : "Chọn ngày";
      return `<label>${I(i ? "clock-3" : "calendar-days")}<span>${title}</span><input type="${t}" aria-label="${title}" title="${title}" id="${prefix ? prefix + (i ? "Time" : "Date") : t}">${I("chevron-down")}</label>`;
    })
    .join("")}</div>`;
}
const routeField = (name, label, value) =>
  `<button data-act="${name}"><small>${label}</small><b id="${name}">${value}</b></button>`;
export const home = `<div id="home"><div class="hero"><img src="/img/coast-1152-510b472b.webp" srcset="/img/coast-480-049879ee.webp 480w, /img/coast-768-86a2ee61.webp 768w, /img/coast-1152-510b472b.webp 1152w" sizes="(max-width:600px) 100vw, (max-width:1100px) 96vw, 1152px" fetchpriority="high" alt="Xe du lịch trên đường ven biển" width="1152" height="658"><div class="heroCopy"><h1>Xe sân bay Cam Ranh<br><span>Phan Rang &amp; du lịch</span></h1><p>${I("map-pin")}Phan Rang</p></div></div><div class="trip box"><div class="radios"><label><input name="tripType" type="radio" value="one" checked>Một chiều</label><label><input name="tripType" type="radio" value="round">Khứ hồi</label></div><div class="pair"><div class="pins"><i></i>${I("map-pin")}</div><div>${routeField("pickup", "Điểm đón", airport)}${routeField("drop", "Điểm đến", city)}</div><button class="icon" data-act="swap" aria-label="Đảo chiều">${I("arrow-up-down")}</button></div>${times()}<div id="round" hidden>${times("return")}</div><button class="primary" data-act="see">Xem giá xe ${I("arrow-right")}</button></div></div><div class="wrap below">${photos}<section><div class="row"><h2>Bảng giá tham khảo</h2><a class="link" href="/bang-gia">${fares.length} tuyến ${I("chevron-right")}</a></div><p class="note">≈ Giá tham khảo một chiều. Hà Tùng xác nhận giá trước chuyến đi.</p><div class="fares">${priceRows(quick.map((i) => fares[i]))}</div><button class="line all" data-act="expand-fares" aria-expanded="false">Xem thêm tuyến ${I("chevron-down")}</button><a class="line all" href="/bang-gia">${I("search")} Tìm trong ${fares.length} tuyến</a></section><section><h2>Các tuyến sân bay Hà Tùng</h2>${routeLinks()}</section>${questions}${footer}</div>`;
export const prices = `${farePicker(I)}<div class="wrap"><section><h2>Thông tin từng tuyến sân bay</h2>${routeLinks()}</section>${footer}</div>`;
export const blank = (msg) =>
  `<div class="box center"><p>${msg}</p>${zalo}</div>`;
