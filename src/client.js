import { farePage, pageSize, placeholder } from "./fare-table.js";
import {
  fares,
  airport,
  city,
  isoVN,
  money,
  quoteMoney,
  vi,
  txt,
  search,
  statusName,
  phone,
} from "./common.js";
import {
  I,
  call,
  zalo,
  lead,
  footer,
  questions,
  times,
  linkMap,
  blank,
} from "./ui.js";
const bookingDialog = document.createElement("dialog");
bookingDialog.className = "booking-modal";
bookingDialog.setAttribute("aria-label", "Đặt xe Hà Tùng");
document.body.append(bookingDialog);
const $ = (s) => (bookingDialog.open && bookingDialog.querySelector(s)) || document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  main = $("main"),
  dialog = $("dialog");
const base = main.innerHTML,
  prices = location.pathname === "/bang-gia";
let trip = {
    pickup: airport,
    drop: city,
    tripType: "one",
    car: "5",
    date: "",
    time: "",
    returnDate: "",
    returnTime: "",
    pax: 1,
  },
  group = "featured",
  query = "",
  start = 0,
  last = "",
  booked,
  promptInstall,
  timer,
  pending = false;
const uuid = () => crypto.randomUUID();
let device = uuid();
try {
  device = localStorage.getItem("xe-device") || device;
  localStorage.setItem("xe-device", device);
} catch {}
const fare = () =>
  fares.find((r) => r[0] === trip.pickup && r[1] === trip.drop);
const price = () =>
  trip.tripType === "round" ? null : fare()?.[trip.car === "5" ? 2 : 3];
const snack = (s) => {
  clearTimeout(timer);
  $("#snack").textContent = s;
  timer = setTimeout(() => ($("#snack").textContent = ""), 4300);
};
async function post(path, x) {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    body: JSON.stringify({ ...x, device }),
    signal: AbortSignal.timeout(23000),
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error);
  return d;
}
function go(v) {
  if (location.hash === "#" + v) view();
  else location.hash = v;
}
function show(title, body) {
  dialog.innerHTML = `<div class="row"><h2>${txt(title)}</h2><button data-act="close" class="icon" aria-label="Đóng">${I("x")}</button></div>${body}`;
  dialog.showModal();
}
function pick(key) {
  const from = key === "pickup";
  const list = [
    ...new Set(
      fares
        .filter((r) => from || r[0] === trip.pickup)
        .map((r) => r[from ? 0 : 1]),
    ),
  ];
  show(
    from ? "Chọn điểm đón" : "Đi từ " + trip.pickup,
    `<input type="search" id="query" placeholder="Gõ tên địa điểm…" autocomplete="off" aria-label="Tìm địa điểm"><p class="note">Chọn gợi ý hoặc nhập địa chỉ riêng.</p><button class="line custom-place" id="use-place" type="button">Dùng địa chỉ vừa nhập</button><div id="suggest" class="scroll"></div>`,
  );
  const q = $("#query");
  function repaint() {
    $("#use-place").disabled = !q.value.trim();
    $("#suggest").innerHTML =
      search(q.value, list)
        .map(
          (s) =>
            `<button data-${from ? "from" : "to"}="${txt(s)}">${I(s === airport ? "plane" : "map-pin")}${txt(s)} ${s === trip[key] ? I("check") : ""}</button>`,
        )
        .join("") ||
      `<p>Chưa có gợi ý phù hợp. Anh chị có thể dùng địa chỉ vừa nhập.</p>`;
  }
  q.oninput = repaint;
  q.onkeydown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#use-place").click(); }
  };
  $("#use-place").onclick = () => {
    const value = q.value.trim().slice(0,130);
    if (!value) return;
    dialog.close();
    setRoute(from ? value : trip.pickup, from ? trip.drop : value);
  };
  repaint();
  q.focus();
}
function updateTrip() {
  for (const k of ["pickup", "drop"])
    if ($("#" + k)) $("#" + k).textContent = trip[k];
  if ($("#round")) $("#round").hidden = trip.tripType !== "round";
  $$(".radios input").forEach((x) => {
    x.checked = x.value === trip.tripType;
    x.onchange = () => {
      trip.tripType = x.value;
      updateTrip();
    };
  });
  (bookingDialog.open ? [...bookingDialog.querySelectorAll(".times input")] : $$("main .times input")).forEach((e) => {
    const key = e.id.replace("book-", "");
    if (e.type === "date")
      e.min = (key === "returnDate" && trip.date) || isoVN().slice(0, 10);
    e.value = trip[key];
    e.previousElementSibling.textContent = e.value
      ? e.type === "date"
        ? vi(e.value)
        : e.value
      : e.title;
    e.onchange = () => {
      trip[key] = e.value;
      updateTrip();
    };
    e.onclick = () => {
      try {
        e.showPicker();
      } catch {}
    };
  });
}
function setRoute(a, b) {
  trip.pickup = a;
  trip.drop = b;

  updateTrip();
}
function list() {
  const q = $("#q");
  q.value = query;
  q.placeholder = placeholder(group);
  q.setAttribute("aria-label", q.placeholder);
  $(".hp-clear").hidden = !query;
  $("#results").innerHTML = farePage(group, query, start);
  $$("[data-group]").forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      String(
        b.dataset.group === group && (group !== "featured" || !query.trim()),
      ),
    ),
  );
}
function filterList({ group: nextGroup, list: action }) {
  const paging = action === "prev" || action === "next";
  if (paging)
    start = Math.max(0, start + (action === "prev" ? -pageSize : pageSize));
  else {
    start = 0;
    if (nextGroup) group = nextGroup;
    if (action === "all" || action === "broaden") group = "all";
    if (action === "featured") group = "featured";
    if (action !== "broaden") query = "";
  }
  list();
  if (action === "clear") $("#q").focus({ preventScroll: true });
  else if (!nextGroup) {
    const follow = paging && $(`[data-list="${action}"]:enabled`);
    (follow || $(".hp-fare") || $("#results button"))?.focus({
      preventScroll: true,
    });
  }
}
function pair(t = trip, edit = true) {
  return `<div class="pair"><div class="pins"><i></i>${I("map-pin")}</div><div><div class="stop"><b>${txt(t.pickup)}</b></div><div class="stop"><b>${txt(t.drop)}</b></div></div>${edit ? `<button class="link" data-act="edit">${I("pencil")} Sửa</button>` : ""}</div>`;
}
function info(t) {
  return `<div class="info"><span>${I("calendar-days")}${t.date ? vi(t.date) : "Chưa chọn"}</span><span>${I("clock-3")}${t.time || "Giờ đón"}</span><span>${I("car-front")}${t.car} chỗ</span></div>${t.tripType === "round" ? `<p>Về ${vi(t.returnDate)} · ${t.returnTime}</p>` : ""}`;
}
function cars() {
  const round = trip.tripType === "round";
  return `<div class="box">${pair()}<div class="row">${linkMap(trip.pickup, trip.drop)}<b>${round ? "Khứ hồi" : "Một chiều"}</b></div>${times()}${round ? times("return") : ""}</div><h2>Giá theo loại xe</h2>${[5, 7].map((c, j) => `<article class="box prices"><img src="/img/${c}.webp" alt="Minh họa xe ${c} chỗ"><div><h3>Xe ${c} chỗ</h3><strong>${quoteMoney(round ? null : fare()?.[j + 2])}</strong><button class="primary" data-car="${c}">Đặt xe ngay ${I("arrow-right")}</button></div></article>`).join("")}<div class="row"><b>Cần tư vấn chọn xe?</b> ${zalo}</div><p class="note">${round ? "Hà Tùng sẽ báo giá theo lịch đi và về." : "Giá tham khảo cho một chiều. Hà Tùng sẽ gọi để chốt giá và xác nhận điểm đón."}</p>`;
}
const field = (
  key,
  label,
  placeholder = "",
  type = "text",
  max = 130,
  required = true,
) =>
  `<label class="field">${label}<input type="${type}" id="book-${key}" name="${key}" placeholder="${placeholder}" maxlength="${max}" value="${txt(trip[key])}" ${required ? "required" : ""} autocomplete="${key === "name" ? "name" : key === "phone" ? "tel" : "off"}"></label>`;
function vehicleChoice() {
  return `<div role="group" aria-label="Chọn loại xe" class="hp-models">${[5,7].map((car)=>`<button type="button" class="hp-model" data-model="${car}" aria-pressed="${+trip.car===car}"><span>Xe ${car} chỗ</span><strong>${quoteMoney(trip.tripType === "round" ? null : fare()?.[car===5?2:3])}</strong></button>`).join("")}</div>`;
}
function form() {
  trip.pax = Math.min(trip.pax, +trip.car - 1);
  const places = [...new Set(fares.flatMap(r=>r.slice(0,2)))];
  const schedule = (prefix="") => `<div class="booking-dates">${["date","time"].map((type,i)=>{const key=prefix ? prefix+(i ? "Time":"Date") : type;return `<label class="field">${prefix ? (i ? "Giờ về":"Ngày về") : (i ? "Giờ đón":"Ngày đón")}<input type="${type}" id="book-${key}" name="${key}" value="${txt(trip[key])}" ${type==="date" ? `min="${prefix && trip.date || isoVN().slice(0,10)}"` : ""} ${!prefix || trip.tripType==="round" ? "required":""}></label>`;}).join("")}</div>`;
  return `<form id="order" class="stack booking-content booking-v2"><div class="booking-route"><label class="field">Điểm đón<div class="booking-input">${I("map-pin")}<input name="pickup" required maxlength="130" list="booking-places" value="${txt(trip.pickup)}" placeholder="Anh chị muốn đón ở đâu?" autocomplete="off"></div></label><button class="booking-swap" type="button" data-act="booking-swap" aria-label="Đảo điểm đón và điểm đến">${I("arrow-up-down")}</button><label class="field">Điểm đến<div class="booking-input">${I("map-pin")}<input name="drop" required maxlength="130" list="booking-places" value="${txt(trip.drop)}" placeholder="Nơi anh chị muốn đến" autocomplete="off"></div></label></div><datalist id="booking-places">${places.map(p=>`<option value="${txt(p)}"></option>`).join("")}</datalist><p class="note">Chọn gợi ý hoặc nhập địa chỉ cụ thể của anh chị.</p><div class="booking-segments" role="group" aria-label="Hình thức chuyến đi">${[["one","Một chiều"],["round","Khứ hồi"]].map(([v,l])=>`<label><input type="radio" name="tripType" value="${v}" ${trip.tripType===v ? "checked":""}><span>${l}</span></label>`).join("")}</div>${field("name","Họ và tên","Tên của anh chị","text",75)}${field("phone","Số điện thoại","Số để Hà Tùng liên hệ","tel",30)}<label class="field">Loại xe<select name="car">${[5,7].map(c=>`<option value="${c}" ${+trip.car===c ? "selected":""}>Xe ${c} chỗ</option>`).join("")}</select></label>${schedule()}<div class="booking-return" ${trip.tripType==="round" ? "":"hidden"}>${schedule("return")}</div><details><summary>Thêm điểm hẹn và ghi chú ${I("chevron-down")}</summary><div class="stack">${field("from","Điểm hẹn đón cụ thể","Số nhà, khách sạn hoặc ga sân bay","text",130,false)}${field("to","Điểm trả cụ thể","Địa chỉ trả khách","text",130,false)}${field("flight","Mã chuyến bay (nếu có)","Ví dụ VN1340","text",40,false)}<div class="row"><b>Số khách</b><div class="row stepper"><button type="button" data-act="minus" aria-label="Giảm số khách">−</button><b id="pax">${trip.pax}</b><button type="button" data-act="plus" aria-label="Tăng số khách">+</button></div></div><label class="field">Ghi chú<textarea name="note" maxlength="155" rows="3" placeholder="Hành lý hoặc điều anh chị cần hỗ trợ…">${txt(trip.note)}</textarea></label></div></details><div class="booking-quote"><div class="row"><b>Giá tham khảo</b><strong class="total">${quoteMoney(price())}</strong></div><p class="note" id="quote-note">Anh chị cứ gửi lịch trình nhé. Hà Tùng sẽ tư vấn và báo giá phù hợp để anh chị cân nhắc trước khi xác nhận chuyến xe.</p></div><p class="error" role="alert" id="error"></p><button class="primary" type="submit">Gửi yêu cầu đặt xe</button><p class="center note">Hà Tùng sẽ liên hệ xác nhận lịch đón và giá chuyến đi.</p></form>`;
}
function openBooking() {
  bookingDialog.innerHTML = `<div class="booking-head row"><div><small>HÀ TÙNG · XE HỢP ĐỒNG</small><h2>Đặt chuyến xe của bạn</h2></div><button class="icon" data-act="close-booking" aria-label="Đóng đặt xe">${I("x")}</button></div>${form()}`;
  if (!bookingDialog.open) bookingDialog.showModal();
  bookingDialog.scrollTop = 0;
  $("#order").oninput = () => {
    Object.assign(trip, Object.fromEntries(new FormData($("#order"))));
    trip.pax = Math.min(+trip.pax, +trip.car - 1);
    $("#pax").textContent = trip.pax;
    const round = trip.tripType === "round";
    $(".booking-return").hidden = !round;
    bookingDialog.querySelectorAll(".booking-return input").forEach(e => e.required = round);
    bookingDialog.querySelector('[name="returnDate"]').min = trip.date || isoVN().slice(0,10);
    $("#order .total").textContent = quoteMoney(price());
    $("#quote-note").textContent = price() == null ? "Anh chị để lại thông tin nhé, Hà Tùng sẽ liên hệ tư vấn và gửi giá phù hợp với hành trình trước khi anh chị quyết định đặt xe." : "Đây là giá tham khảo một chiều. Hà Tùng sẽ liên hệ xác nhận giá và lịch đón để anh chị yên tâm trước chuyến đi.";
    bookingDialog.querySelectorAll("[data-model]").forEach(b=>b.querySelector("strong").textContent=quoteMoney(trip.tripType === "round" ? null : fare()?.[b.dataset.model === "5" ? 2 : 3]));
  };
  updateTrip();
}
bookingDialog.addEventListener("cancel", e=> { e.preventDefault(); back(); });
const privacy = `<div class="stack"><p>Hà Tùng dùng tên, số điện thoại, địa điểm và lịch trình để báo giá, xác nhận, phân công tài xế và đối soát. Đơn được lưu trong hệ thống Cloudflare và gửi vào kênh Telegram của bộ phận điều xe.</p><p>Thiết bị lưu mã ngẫu nhiên để tra cứu lịch sử. Chọn “Quên lịch sử trên máy” nếu dùng chung điện thoại. Để yêu cầu sửa hoặc xóa thông tin, gọi 0522 037 037.</p><p>Khi bạn mở Google Maps, hai địa danh của tuyến sẽ được chuyển sang Google. Mã QR được tạo ngay trên máy. Hà Tùng không yêu cầu mã OTP hay mật khẩu ngân hàng.</p></div>`;
const setup = `<div class="box stack"><h2>Thêm Hà Tùng vào màn hình chính</h2><button class="primary" id="install" data-act="install" ${promptInstall ? "" : "hidden"}>${I("download")} Cài ứng dụng</button><p><b>Android</b> · Mở trang này bằng Chrome, chạm ⋮ rồi chọn “Thêm vào màn hình chính” hoặc “Cài đặt ứng dụng”.</p><p><b>iPhone</b> · Mở bằng Safari, chọn Chia sẻ rồi “Thêm vào Màn hình chính”.</p><p>Nếu đang dùng Zalo hoặc Facebook, hãy mở bằng trình duyệt của máy. Cần kết nối mạng để gửi đơn và cập nhật trạng thái.</p></div>`;
const support = () =>
  `<div class="box stack"><h2>Liên hệ Hà Tùng</h2><strong class="total">0522 037 037</strong><div class="grid">${call}${zalo}</div></div>${questions}${setup}${footer}`;
function card(t) {
  if (t.test)
    return (
      '<div class="box stack"><b>Đơn kiểm tra · Không điều xe</b><code>' +
      t.id +
      "</code><p>" +
      (t.delivery === "sent"
        ? "Telegram đã xác nhận gửi."
        : "Telegram chưa xác nhận gửi.") +
      "</p>" +
      (t.delivery === "approved_retry"
        ? '<button class="line" data-testretry="' +
          t.id +
          '">Gửi lại mã thử một lần</button>'
        : "") +
      "</div>"
    );

  return `<div class="box stack"> <div class="row"><span class="pill">${statusName[t.status]}</span><b>${money(t.price)}</b></div>${pair(t, false)}${info(t)}<p>Mã chuyến<br><code>${t.id}</code></p><div class="row"><button class="link" data-copy="${t.id}">${I("copy")} Sao chép mã</button>${linkMap(t.pickup, t.drop)}</div>${t.paid ? '<b class="success">Đã thu tiền</b>' : t.price && ["confirmed", "running", "done"].includes(t.status) ? `<button class="line" data-qr="${t.id}">${I("credit-card")} Thanh toán VietQR</button>` : ""}${fares.some(r => r[0] === t.pickup && r[1] === t.drop) ? `<button class="line" data-repeat="${fares.findIndex((r) => r[0] === t.pickup && r[1] === t.drop)}">Đặt lại tuyến</button>` : `<a class="line" href="/#book">Đặt chuyến mới</a>`}</div>`;
}
function receipt() {
  if (booked.test)
    return (
      card(booked) + '<a href="/bang-gia" class="primary">Quay lại bảng giá</a>'
    );
  return `<div class="box stack"><h2 class="success">${I("circle-check")} Đã tiếp nhận yêu cầu</h2><p>${booked.delivery === "sent" ? "Hà Tùng sẽ gọi lại để xác nhận. Hãy lưu mã chuyến để tra cứu." : "Đơn đã được lưu, nhưng chưa xác nhận được thông báo tới điều xe. Vui lòng gọi 0522 037 037 và đọc mã chuyến. Không cần gửi lại."}</p>${call}</div>${card(booked)}<a href="/#trips" class="primary">Xem chuyến đi</a>`;
}
let lookup = {};
async function historyList() {
  const el = $("#records");
  try {
    const rows = await post("history", {});
    el.innerHTML =
      rows.map(card).join("") || "<p>Chưa có chuyến trên thiết bị này.</p>";
  } catch {
    el.textContent = "Chưa tải được lịch sử. Kiểm tra kết nối.";
  }
}
const historyUI = () =>
  `<form class="box stack" id="lookup"><h2>Tra cứu bằng mã chuyến</h2><label class="field">Mã chuyến<input name="id" required placeholder="Nhập mã đã nhận"></label><label class="field">Số điện thoại đặt xe<input type="tel" name="phone" required></label><button class="primary">Tra cứu</button><p role="alert" class="error"></p></form><div id="found"></div><div class="row"><h2>Trên thiết bị này</h2><button data-act="refresh" class="icon" aria-label="Tải lại">${I("refresh-cw")}</button></div><div role="status" class="stack" id="records">Đang tải…</div><button class="line" data-act="forget">Quên lịch sử trên máy</button>`;
let qrLibrary;
function loadQrLibrary() {
  if (window.QRCode) return Promise.resolve();
  if (!qrLibrary) qrLibrary = new Promise((resolve,reject)=>{
    const script=document.createElement("script"); script.src="/qr.js";
    script.onload=resolve; script.onerror=()=>{qrLibrary=null;script.remove();reject(Error("Chưa tải được mã thanh toán. Vui lòng thử lại."));};
    document.head.append(script);
  });
  return qrLibrary;
}
async function qr(id) {
  const x = await post("qr", { id, phone: lookup[id] || "" });
  show(
    "Chuyển khoản VietQR",
    `<div class="stack center"><canvas id="code"></canvas><strong class="total">${money(x.amount)}</strong><b>${txt(x.bank.name)}</b><p>${txt(x.bank.bin)} · STK ${txt(x.bank.account)}</p><b>Nội dung HT${id.slice(0, 8).toUpperCase()}</b><p>Kiểm tra tên người nhận và số tiền trên ứng dụng ngân hàng. Chỉ chuyển một lần. Hà Tùng đối soát thủ công.</p><a class="line" id="saveQr" download="Ha-Tung-QR.png">Lưu mã QR</a></div>`,
  );
  await loadQrLibrary();
  await window.QRCode.toCanvas($("#code"), x.qr, { width: 238, margin: 4 });
  $("#saveQr").href = $("#code").toDataURL();
}
function view() {
  dialog.close();
  bookingDialog.close();
  const v = location.hash.slice(1);
  let title = "",
    html = "",
    tab = prices ? 1 : 0;
  if (v === "cars") {
    title = "Chọn xe";
    html = cars();
    tab = 1;
  }
  if (v === "book") {
    title = "Đặt xe";
    tab = 1;
  }
  if (v === "done" && booked) {
    title = "Yêu cầu đặt xe";
    html = receipt();
    tab = 2;
  }
  if (v === "trips") {
    title = "Chuyến đi";
    html = historyUI();
    tab = 2;
  }
  if (v === "help") {
    title = "Hỗ trợ";
    html = support();
    tab = 3;
  }
  if (v === "privacy") {
    title = "Quyền riêng tư";
    html = privacy;
    tab = 3;
  }
  if (v === "install") {
    title = "Cài ứng dụng";
    html = setup;
    tab = 3;
  }
  if (html)
    main.innerHTML =
      lead(title, v === "book" && !prices ? "cars" : "back") +
      `<div class="wrap narrow">${html}</div>`;
  else if (last || !main.children.length) main.innerHTML = base;
  last = v;
  $(".dock").hidden = v === "book";
  $$("[data-tab]").forEach((a, i) => {
    if (i === tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if ($("#q")) {
    const q = $("#q");
    q.oninput = () => {
      query = q.value;
      start = 0;
      list();
    };
    q.onkeydown = (e) => {
      if (e.key === "Enter") q.blur();
      if (e.key === "Escape") filterList({ list: "clear" });
    };
    list();
  }
  if ($("#records")) historyList();
  if ($("#order"))
    $("#order").oninput = () =>
      Object.assign(trip, Object.fromEntries(new FormData($("#order"))));
  updateTrip();
  if (v === "book") openBooking();
  else window.scrollTo(0, 0);
}
const back = () => {
  if (location.hash) {
    location.hash = "";
    return;
  }
  location.href = "/";
};
const menu = () =>
  show(
    "Hà Tùng",
    [
      ["/", "house", "Trang chủ"],
      ["/bang-gia", "tag", `Bảng giá ${fares.length} tuyến`],
      ["/#trips", "car-front", "Chuyến đi"],
      ["/#help", "headset", "Hỗ trợ"],
      ["/#install", "download", "Cài ứng dụng"],
      ["/bao-mat", "shield-check", "Bảo mật"],
      ["/dieu-khoan", "shield-check", "Điều khoản"],
      ["/dich-vu", "car-front", "Dịch vụ"],
    ]
      .map(([a, i, s]) => `<a href="${a}" class="item">${I(i)}${s}</a>`)
      .join("") + zalo,
  );
document.addEventListener("click", async (e) => {
  if (e.target === dialog || e.target.closest("dialog a")) dialog.close();
  let el = e.target.closest("button");
  if (!el) return;
  const d = el.dataset,
    act = d.act;
  try {
    if (d.testretry) {
      el.disabled = true;
      el.textContent = "Đang kiểm tra…";
      const status = await post("retry-test", { id: d.testretry });
      snack(
        status.delivery === "sent"
          ? "Telegram đã xác nhận gửi."
          : "Telegram chưa xác nhận gửi.",
      );
      await historyList();
      return;
    }
    if (act === "expand-fares") {
      const expanded = el.getAttribute("aria-expanded") !== "true";
      $$("[data-extra-fare]").forEach(row => row.hidden = !expanded);
      el.setAttribute("aria-expanded", String(expanded));
      el.textContent = expanded ? "Thu gọn bảng giá" : "Xem thêm tuyến";
      return;
    }
    if (act === "menu") menu();
    if (act === "close") dialog.close();
    if (act === "close-booking") back();
    if (act === "privacy") show("Quyền riêng tư", privacy);
    if (act === "pickup" || act === "drop") pick(act);
    if (d.from || d.to) {
      dialog.close();
      setRoute(d.from || trip.pickup, d.to || trip.drop);
    }
    if (act === "booking-swap") {
      const f = $("#order");
      [trip.pickup, trip.drop] = [f.elements.drop.value, f.elements.pickup.value];
      f.elements.pickup.value = trip.pickup;
      f.elements.drop.value = trip.drop;
      f.dispatchEvent(new Event("input", {bubbles:true}));
      return;
    }
    if (act === "swap") {
      setRoute(trip.drop, trip.pickup);
    }
    if (d.group || d.list) return filterList(d);
    if (d.model) {
      if (+trip.pax >= +d.model)
        return snack("Xe 5 chỗ chỉ nhận tối đa 4 khách.");
      trip.car = d.model;
      $$("[data-model]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.model === trip.car)),
      );
      $("#order .total").textContent = quoteMoney(price());
      return;
    }
    if (d.route || d.repeat) {
      const r = fares[+(d.route || d.repeat)];
      setRoute(r[0], r[1]);
      trip.tripType = "one";
      trip.from = trip.to = "";
      if (!d.car) go("cars");
    }
    if (d.car) {
      trip.car = d.car;
      go("book");
    }
    if (act === "plus" || act === "minus") {
      $("#pax").textContent = trip.pax = Math.min(
        +trip.car - 1,
        Math.max(1, +trip.pax + (act === "plus" ? 1 : -1)),
      );
    }
    if (act === "home") location.href = "/";
    if (act === "edit") {
      if (prices) {
        sessionStorage.setItem(
          "route",
          JSON.stringify([trip.pickup, trip.drop]),
        );
        location.href = "/";
      } else back();
    }
    if (act === "back") back();
    if (act === "cars" || act === "see") go("cars");
    if (act === "refresh") historyList();
    if (
      act === "forget" &&
      confirm(
        "Quên liên kết tới các chuyến trên máy? Vẫn có thể tra bằng mã và số điện thoại.",
      )
    ) {
      device = uuid();
      localStorage.setItem("xe-device", device);
      lookup = {};
      view();
    }
    if (d.copy) {
      await navigator.clipboard.writeText(d.copy);
      snack("Đã sao chép mã chuyến.");
    }
    if (d.qr) await qr(d.qr);
    if (act === "install" && promptInstall) {
      await promptInstall.prompt();
      promptInstall = null;
      el.hidden = true;
    }
  } catch (err) {
    snack(err.message || "Vui lòng thử lại.");
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target,
    b = f.querySelector(".primary"),
    msg = f.querySelector(".error");
  if (pending) return;
  pending = true;
  msg.textContent = "";
  b.disabled = true;
  try {
    let x = Object.fromEntries(new FormData(f));
    if (f.id === "lookup") {
      x.id = x.id.trim().toLowerCase();
      const r = await post("trip", x);
      lookup[r.id] = x.phone;
      $("#found").innerHTML = card(r);
      $("#found").scrollIntoView({ block: "center" });
      return;
    }
    if (f.id !== "order") return;
    Object.assign(trip, x);
    if (!trip.date || !trip.time || trip.date + "T" + trip.time <= isoVN()) {
      $("#book-date").focus();
      throw Error("Vui lòng chọn ngày và giờ đón trong tương lai.");
    }
    if (
      trip.tripType === "round" &&
      (!trip.returnDate ||
        !trip.returnTime ||
        trip.returnDate + "T" + trip.returnTime <= trip.date + "T" + trip.time)
    )
      throw Error("Vui lòng chọn ngày, giờ về sau giờ đón.");
    if (!/^(0\d{9,10}|\+[1-9]\d{7,14})$/.test(phone(x.phone)))
      throw Error("Vui lòng kiểm tra số điện thoại.");
    b.textContent = "Đang gửi…";
    if (!trip.pickup.trim() || !trip.drop.trim() || trip.pickup.trim().toLocaleLowerCase("vi") === trip.drop.trim().toLocaleLowerCase("vi")) throw Error("Vui lòng nhập điểm đón và điểm đến khác nhau.");
    trip.from = trip.from?.trim() || trip.pickup;
    trip.to = trip.to?.trim() || trip.drop;
    trip.id ||= uuid();
    booked = await post("book", trip);
    if (booked.delivery === "sent" && !booked.test) window.htTrack?.("generate_lead", {currency:"VND"});
    for (let k of ["name", "phone", "from", "to", "flight", "note", "id"])
      delete trip[k];
    if (location.hash === "#book") {
      history.replaceState(null, "", "#done");
      view();
    } else snack("Đã nhận đơn. Xem trong Chuyến đi.");
  } catch (err) {
    msg.textContent =
      err.name === "TypeError" || err.name === "TimeoutError"
        ? "Kết nối gián đoạn. Kiểm tra Chuyến đi trước khi thử lại."
        : err.message;
    if (f.id === "order") b.textContent = "Gửi yêu cầu đặt xe";
  } finally {
    pending = false;
    b.disabled = false;
  }
});
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  promptInstall = e;
  if ($("#install")) $("#install").hidden = false;
});
window.addEventListener("hashchange", view);
try {
  const route = JSON.parse(sessionStorage.getItem("route"));
  sessionStorage.removeItem("route");
  if (route && fares.some((r) => r[0] === route[0] && r[1] === route[1]))
    setRoute(...route);
} catch {}
view();
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js").catch(() => {});
