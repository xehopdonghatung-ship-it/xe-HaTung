import { routePath, routeLinks, sceneImage, sceneCredit, destinationStories } from "./route-seo.js";
import { farePicker } from "./fare-table.js";
import { fares, quoteMoney as money, airport, city, txt, maps, isoVN } from "./common.js";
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
export const questions = `<section id="hoi-dap" class="faq-section" style="scroll-margin-top:90px"><div class="section-intro"><p class="eyebrow">TRƯỚC CHUYẾN ĐI</p><h2>Một vài điều anh chị thường hỏi</h2><p>Thông tin ngắn gọn để anh chị dễ chuẩn bị hành trình. Cần trao đổi thêm, Hà Tùng luôn sẵn lòng tư vấn qua điện thoại.</p></div><div class="faq-items">${faq.map(([q, a]) => `<details><summary>${q}${I("chevron-down")}</summary><p>${a}</p></details>`).join("")}</div></section>`;
export const footer = `<footer class="site-footer"><div class="footer-grid"><div><p class="eyebrow">HÀ TÙNG · XE HỢP ĐỒNG</p><h2>Đồng hành cùng<br>chuyến đi của anh chị.</h2><p>Xe riêng 5 và 7 chỗ, đưa đón sân bay Cam Ranh, Phan Rang và hành trình du lịch theo lịch hẹn.</p><a class="footer-phone" href="tel:+84522037037">0522 037 037</a></div><div><h3>Khám phá Hà Tùng</h3><a href="/gioi-thieu">Về Hà Tùng</a><a href="/dich-vu">Dịch vụ xe riêng</a><a href="/bang-gia">Bảng giá tham khảo</a><a href="/#trips">Tra cứu chuyến đi</a><a href="/#install">Cài ứng dụng</a></div><div><h3>Kết nối & hỗ trợ</h3><a href="https://zalo.me/0522037037" target="_blank" rel="noopener noreferrer">Nhắn Zalo</a><a href="https://www.facebook.com/hatungxehopdong" target="_blank" rel="noopener noreferrer">Facebook Hà Tùng</a><a href="https://www.tiktok.com/@h.tng.xe.hp.ng" target="_blank" rel="noopener noreferrer">TikTok Hà Tùng</a><a href="https://maps.google.com/maps?cid=11857628368154326975" target="_blank" rel="noopener noreferrer">Google Maps Phan Rang</a></div></div><div class="footer-bottom"><p>62/1 Hải Thượng Lãn Ông, TDP 21, phường Phan Rang, Khánh Hòa</p><div><a href="/bao-mat">Bảo mật</a><a href="/dieu-khoan">Điều khoản</a></div></div></footer>`;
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
  `<label class="home-stop"><small>${label}</small><input id="${name}" name="${name}" list="home-places" value="${txt(value)}" maxlength="130" autocomplete="off" placeholder="Nhập địa chỉ" data-home-place="${name}"></label>`;
export function bookingForm(trip = {pickup:airport,drop:city,tripType:"one",car:"5",pax:1}) {
  const route = fares.find(r=>r[0]===trip.pickup && r[1]===trip.drop);
  const price = () => trip.tripType === "round" ? null : route?.[+trip.car===5 ? 2:3];
const field = (
  key,
  label,
  placeholder = "",
  type = "text",
  max = 130,
  required = true,
) =>
  `<label class="field">${label}<input type="${type}" id="book-${key}" name="${key}" placeholder="${placeholder}" maxlength="${max}" value="${txt(trip[key])}" ${required ? "required" : ""} autocomplete="${key === "name" ? "name" : key === "phone" ? "tel" : "off"}"></label>`;

  trip.pax = Math.min(trip.pax, +trip.car - 1);
  const places = [...new Set(fares.flatMap(r=>r.slice(0,2)))];
  const schedule = (prefix="") => `<div class="booking-dates">${["date","time"].map((type,i)=>{const key=prefix ? prefix+(i ? "Time":"Date") : type;return `<label class="field">${prefix ? (i ? "Giờ về":"Ngày về") : (i ? "Giờ đón":"Ngày đón")}<input type="${type}" id="book-${key}" name="${key}" value="${txt(trip[key])}" ${type==="date" ? `min="${prefix && trip.date || isoVN().slice(0,10)}"` : ""} ${!prefix || trip.tripType==="round" ? "required":""}></label>`;}).join("")}</div>`;
  return `<form id="order" class="stack booking-content booking-v2"><div class="booking-route"><label class="field">Điểm đón<div class="booking-input">${I("map-pin")}<input name="pickup" required maxlength="130" list="booking-places" value="${txt(trip.pickup)}" placeholder="Anh chị muốn đón ở đâu?" autocomplete="off"></div></label><button class="booking-swap" type="button" data-act="booking-swap" aria-label="Đảo điểm đón và điểm đến">${I("arrow-up-down")}</button><label class="field">Điểm đến<div class="booking-input">${I("map-pin")}<input name="drop" required maxlength="130" list="booking-places" value="${txt(trip.drop)}" placeholder="Nơi anh chị muốn đến" autocomplete="off"></div></label></div><datalist id="booking-places">${places.map(p=>`<option value="${txt(p)}"></option>`).join("")}</datalist><p class="note">Chọn gợi ý hoặc nhập địa chỉ cụ thể của anh chị.</p><div class="booking-segments" role="group" aria-label="Hình thức chuyến đi">${[["one","Một chiều"],["round","Khứ hồi"]].map(([v,l])=>`<label><input type="radio" name="tripType" value="${v}" ${trip.tripType===v ? "checked":""}><span>${l}</span></label>`).join("")}</div>${field("name","Họ và tên","Tên của anh chị","text",75)}${field("phone","Số điện thoại","Số để Hà Tùng liên hệ","tel",30)}<label class="field">Loại xe<select name="car">${[5,7].map(c=>`<option value="${c}" ${+trip.car===c ? "selected":""}>Xe ${c} chỗ</option>`).join("")}</select></label>${schedule()}<div class="booking-return" ${trip.tripType==="round" ? "":"hidden"}>${schedule("return")}</div><details><summary>Thêm điểm hẹn và ghi chú ${I("chevron-down")}</summary><div class="stack">${field("from","Điểm hẹn đón cụ thể","Số nhà, khách sạn hoặc ga sân bay","text",130,false)}${field("to","Điểm trả cụ thể","Địa chỉ trả khách","text",130,false)}${field("flight","Mã chuyến bay (nếu có)","Ví dụ VN1340","text",40,false)}<div class="row"><b>Số khách</b><div class="row stepper"><button type="button" data-act="minus" aria-label="Giảm số khách">−</button><b id="pax">${trip.pax}</b><button type="button" data-act="plus" aria-label="Tăng số khách">+</button></div></div><label class="field">Ghi chú<textarea name="note" maxlength="155" rows="3" placeholder="Hành lý hoặc điều anh chị cần hỗ trợ…">${txt(trip.note)}</textarea></label></div></details><div class="booking-quote"><div class="row"><b>Giá tham khảo</b><strong class="total">${money(price())}</strong></div><p class="note" id="quote-note">Anh chị cứ gửi lịch trình nhé. Hà Tùng sẽ tư vấn và báo giá phù hợp để anh chị cân nhắc trước khi xác nhận chuyến xe.</p></div><p class="error" role="alert" id="error"></p><button class="primary" type="submit">Gửi yêu cầu đặt xe</button><p class="center note">Hà Tùng sẽ liên hệ xác nhận lịch đón và giá chuyến đi.</p></form>`;
}

const journeyCards = `<section class="journey-section"><div class="section-intro"><p class="eyebrow">MỖI ĐIỂM ĐẾN, MỘT TRẢI NGHIỆM</p><h2>Đi cùng Hà Tùng, khám phá miền biển</h2><p>Chọn nơi anh chị muốn đến. Xem cảnh đẹp, gợi ý hành trình và thông tin đưa đón trước khi đặt xe.</p></div><div class="journey-grid">${Object.entries(destinationStories).map(([place,d])=>`<article class="journey-card"><a href="${routePath(airport,place)}" class="journey-photo">${sceneImage(d.photo)}</a><div class="journey-body"><p class="eyebrow">${d.tag}</p><h3><a href="${routePath(airport,place)}">${place}</a></h3><p>${d.intro}</p><a class="story-link" href="${routePath(airport,place)}">Khám phá hành trình</a></div><div class="photo-credit">${sceneCredit(d.photo)}</div></article>`).join("")}</div></section>`;
const homeTrust = `<section class="home-trust"><div><p class="eyebrow">CHUYẾN XE ĐƯỢC CHUẨN BỊ CHU ĐÁO</p><h2>Rõ lịch trình.<br>An tâm lên đường.</h2><p>Anh chị gửi nhu cầu, Hà Tùng cùng anh chị thống nhất điểm hẹn, loại xe và giá trước chuyến đi.</p><a class="primary" href="/#book">Trao đổi chuyến đi</a></div><div class="trust-points"><article><h3>Đón tại nơi anh chị cần</h3><p>Sân bay, khách sạn hoặc địa chỉ riêng. Có thể nhập trực tiếp địa điểm khi đặt xe.</p></article><article><h3>Chọn xe theo hành lý</h3><p>Thông báo số khách và vali để được tư vấn xe 5 hoặc 7 chỗ phù hợp.</p></article><article><h3>Thống nhất trước khi đi</h3><p>Giá trên web là tham khảo. Hà Tùng liên hệ xác nhận lịch và tổng giá theo hành trình.</p></article></div></section>`;
export const home = `<div id="home"><div class="hero"><img src="/img/coast-1152-510b472b.webp" srcset="/img/coast-480-049879ee.webp 480w, /img/coast-768-86a2ee61.webp 768w, /img/coast-1152-510b472b.webp 1152w" sizes="(max-width:600px) 100vw, (max-width:1100px) 96vw, 1152px" fetchpriority="high" alt="Xe du lịch trên đường ven biển" width="1152" height="658"><div class="heroCopy"><h1>Xe sân bay Cam Ranh<br><span>Phan Rang &amp; du lịch</span></h1><p>${I("map-pin")}Phan Rang</p></div></div><div class="trip box"><div class="radios"><label><input name="tripType" type="radio" value="one" checked>Một chiều</label><label><input name="tripType" type="radio" value="round">Khứ hồi</label></div><div class="pair"><div class="pins"><i></i>${I("map-pin")}</div><div>${routeField("pickup", "Điểm đón", airport)}${routeField("drop", "Điểm đến", city)}</div><button class="icon" data-act="swap" aria-label="Đảo chiều">${I("arrow-up-down")}</button></div><datalist id="home-places">${[...new Set(fares.flatMap(r=>r.slice(0,2)))].map(p=>`<option value="${txt(p)}"></option>`).join("")}</datalist>${times()}<div id="round" hidden>${times("return")}</div><button class="primary" data-act="home-book">Đặt xe ngay</button></div></div><div class="wrap below">${photos}<section class="home-fares"><div class="section-intro"><p class="eyebrow">CHỌN HÀNH TRÌNH PHÙ HỢP</p><h2>Chuyến đi rõ ràng từ mức giá tham khảo</h2><p>Tra nhanh các tuyến thường được lựa chọn. Hà Tùng sẽ trao đổi địa chỉ và lịch đi để xác nhận giá phù hợp với anh chị.</p></div><div class="row"><h3>Bảng giá tham khảo</h3><a class="link" href="/bang-gia">${fares.length} tuyến ${I("chevron-right")}</a></div><p class="note">≈ Giá tham khảo một chiều. Hà Tùng xác nhận giá trước chuyến đi.</p><div class="fares">${priceRows(quick.map((i) => fares[i]))}</div><button class="line all" data-act="expand-fares" aria-expanded="false">Xem thêm tuyến ${I("chevron-down")}</button><a class="line all" href="/bang-gia">${I("search")} Tìm trong ${fares.length} tuyến</a></section>${journeyCards}${homeTrust}<section class="airport-links"><p class="eyebrow">ĐƯA ĐÓN HAI CHIỀU</p><h2>Chọn đúng chiều, xem đúng hành trình</h2>${routeLinks()}</section>${questions}${footer}</div>`;
export const prices = `${farePicker(I)}<div class="wrap"><section><h2>Thông tin từng tuyến sân bay</h2>${routeLinks()}</section>${footer}</div>`;
export const blank = (msg) =>
  `<div class="box center"><p>${msg}</p>${zalo}</div>`;
