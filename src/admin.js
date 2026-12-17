import {
  banks,
  txt,
  isoVN,
  statusName,
  money,
  vi,
  phone,
  payload,
} from "./common.js";
import { I, linkMap } from "./ui.js";
const $ = (s) => document.querySelector(s),
  root = $("main");
let scope = "new",
  month = isoVN().slice(0, 7),
  offset = 0,
  tab = "orders",
  model,
  key = location.hash.slice(1);
if (key) history.replaceState(null, "", location.pathname);
const data = (f) => Object.fromEntries(new FormData(f));
const item = (s, name, type = "text", val = "", opt = "required") =>
  `<label class="field">${s}<input type="${type}" name="${name}" value="${txt(val)}" ${opt}></label>`;
const on = (s, cond) =>
  `<label class="consent"><input type="checkbox" name="${s}" ${cond ? "checked" : ""}>`;
let timer;
function toast(m) {
  clearTimeout(timer);
  $("#snack").textContent = m;
  timer = setTimeout(() => ($("#snack").textContent = ""), 4600);
}
async function api(action, obj = {}) {
  const res = await fetch("/api/" + action, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(obj),
  });
  const d = await res.json();
  if (res.status === 401 && action !== "bank") login();
  if (!res.ok) throw Error(d.error);
  return d;
}
function login() {
  model = null;
  root.innerHTML = `<div class="wrap narrow"><form class="box stack" id="signin"><h1>Điều hành Hà Tùng</h1><p>Chỉ dành cho người quản lý.</p>${item("Mật khẩu quản trị", "pass", "password", "", 'required minlength="12" maxlength="128" autocomplete="current-password"')}<button class="primary">Đăng nhập</button></form><details ${key ? "open" : ""}><summary>Kích hoạt lần đầu ${I("chevron-down")}</summary><form class="stack" id="activate">${item("Mã kích hoạt dùng một lần", "key", "password", key, 'required autocomplete="off"')}${item("Đặt mật khẩu (ít nhất 12 ký tự)", "pass", "password", "", 'required minlength="12" maxlength="128" autocomplete="new-password"')}${item("Nhập lại mật khẩu", "again", "password", "", 'required autocomplete="new-password"')}<button class="primary">Kích hoạt quản trị</button></form></details></div>`;
}
const driverForm = (d = {}) =>
  `<form class="stack box" data-form="driver" data-id="${d.id || ""}"><h3>${d.id ? "Sửa tài xế" : "Thêm tài xế"}</h3>${item("Tên tài xế", "name", "text", d.name)}<div class="grid">${item("Điện thoại", "phone", "tel", d.phone)}${item("Biển số", "plate", "text", d.plate)}</div>${on("active", d.active !== 0)}Đang nhận chuyến</label><button class="line">Lưu tài xế</button></form>`;
function bankForm(b = {}) {
  return `<form class="box stack" id="bank"><h2>VietQR nhận tiền</h2><p>Mã theo từng đơn đã xác nhận. Kiểm tra đúng tên người nhận trên ứng dụng ngân hàng trước khi bật. Chỉ đánh dấu đã thu tiền sau khi đối soát.</p><label class="field">Ngân hàng<select id="choice"><option value="">Nhập BIN ngân hàng</option>${Object.entries(
    banks,
  )
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(
      ([k, n]) =>
        `<option value="${k}" ${b.bin === k ? "selected" : ""}>${n}</option>`,
    )
    .join(
      "",
    )}</select></label>${item("BIN (6 chữ số)", "bin", "text", b.bin, 'required pattern="970[0-9]{3}" inputmode="numeric"')}${item("Số tài khoản", "account", "text", b.account, 'required inputmode="numeric" pattern="[0-9]{4,25}"')}${item("Tên người thụ hưởng", "name", "text", b.name)}<button type="button" class="line" id="preview">Xem QR kiểm tra · 1.000đ</button><div class="center" id="sample" hidden><canvas></canvas><p>Chỉ quét để kiểm tra tên người nhận. Không chuyển tiền.</p></div>${on("on", b.on)}Đã kiểm tra người nhận, bật VietQR cho khách</label>${item("Xác nhận bằng mật khẩu quản trị", "pass", "password", "", 'required autocomplete="current-password"')}<button class="primary">Lưu cấu hình</button></form>`;
}
const delivery = {
  approved_retry: "Chờ thử lại",
  pending: "Đang gửi",
  failed: "Gửi lỗi",
  uncertain: "Chưa rõ kết quả",
  sent: "Đã gửi",
};
function orderForm(o) {
  const x = o.data;
  return `<details><summary>${o.test ? "KIỂM TRA · " : ""}${txt(x.pickup)} → ${txt(x.drop)}<small>${vi(x.date)} · ${x.time} · ${txt(x.name)} · ${money(o.price)} · ${statusName[o.status]} ${o.paid ? "· Đã thu" : ""}</small><small class="${o.delivery === "sent" ? "" : "warning"}">Telegram · ${delivery[o.delivery]} · ${model.drivers.find((d) => d.id === o.driver) ? txt(model.drivers.find((d) => d.id === o.driver).name) : "Chưa phân xe"}</small></summary>
<form class="stack" data-form="update" data-id="${o.id}"><code>${o.id}</code><b>${txt(x.name)} · <a href="tel:${txt(phone(x.phone))}">${txt(x.phone)}</a></b><p>Xe ${x.car} chỗ · ${x.pax} khách ${x.flight ? " · " + txt(x.flight) : ""} ${x.tripType === "round" ? " · Về " + vi(x.returnDate) + " " + x.returnTime : ""}</p><div>Đón tại ${txt(x.from)}<br>Trả tại ${txt(x.to)}<br>${txt(x.note)}</div>${linkMap(x.pickup, x.drop)}
<label class="field">Trạng thái<select name="status">${Object.entries(
    statusName,
  )
    .map(
      ([s, t]) =>
        `<option value="${s}" ${s === o.status ? "selected" : ""}>${t}</option>`,
    )
    .join("")}</select></label>
<label class="field">Tài xế<select name="driver"><option value="">Chưa phân xe</option>${model.drivers
    .filter((d) => d.active || d.id === o.driver)
    .map(
      (d) =>
        `<option value="${d.id}" ${o.driver === d.id ? "selected" : ""}>${txt(d.name + " · " + d.plate + " · " + d.phone)}</option>`,
    )
    .join("")}</select></label>
${item("Giá chốt (VND)", "price", "number", o.price ?? "", 'min="1" max="99999999" inputmode="numeric"')}${on("paid", o.paid)}Đã đối soát và thu đủ tiền</label><button class="primary">Lưu đơn</button>${o.delivery !== "sent" && !o.test && o.status === "new" ? `<button type="button" data-retry="${o.id}" class="line">Thử gửi lại Telegram</button>` : ""}</form></details>`;
}
async function draw() {
  const oldY = scrollY;
  model = await api("overview", { scope, month, offset });
  const s = model.stats;
  let body;
  if (tab === "drivers")
    body =
      driverForm() +
      model.drivers
        .map(
          (d) =>
            `<details><summary>${txt(d.name + " · " + d.plate)} · ${d.active ? "Đang nhận" : "Tạm nghỉ"}<small>${txt(d.phone)}</small></summary>${driverForm(d)}</details>`,
        )
        .join("");
  else if (tab === "bank") body = bankForm(model.bank || {});
  else
    body = `<div class="box stack"><div class="between"><b>Tháng đón khách</b><input type="month" class="input" style="width:55%" id="month" aria-label="Tháng" value="${month}"></div><div class="grid"><div>Doanh thu<br><strong>${money(s.revenue)}</strong></div><div>Đã thu<br><strong>${money(s.collected)}</strong></div></div><p>${s.trips} đơn trong tháng, loại trừ đơn thử và đơn hủy. Chỉ tính doanh thu chuyến đã hoàn tất.</p></div><div class="filters">${[
      ["new", "Chờ xác nhận"],
      ["month", "Theo tháng"],
      ["all", "Tất cả"],
    ]
      .map(
        ([v, n]) =>
          `<button data-scope="${v}" aria-pressed="${scope === v}">${n}</button>`,
      )
      .join(
        "",
      )}<button aria-label="Tải lại" data-do="refresh">${I("refresh-cw")}</button></div><div class="orders">${model.orders.map(orderForm).join("") || "<p>Chưa có đơn trong mục này.</p>"}</div><div class="between"><button class="line" data-do="prev" ${offset ? "" : "hidden"}>Trang trước</button><button class="line" data-do="next" ${model.more ? "" : "hidden"}>Trang sau</button></div>`;
  root.innerHTML = `<div class="wrap stack"><div class="row"><h2>Điều hành</h2><button class="line" data-do="logout">Đăng xuất</button></div><div class="filters">${[
    ["orders", "Đơn & doanh thu"],
    ["drivers", "Tài xế"],
    ["bank", "VietQR"],
  ]
    .map(
      ([v, n]) =>
        `<button data-tab="${v}" aria-pressed="${tab === v}">${n}</button>`,
    )
    .join("")}</div>${body}</div>`;
  window.scrollTo(0, oldY);
}
root.onchange = (e) => {
  const el = e.target;
  if (el.id === "choice") $("[name=bin]").value = el.value;
  if (el.id === "month" && el.value) {
    month = el.value;
    offset = 0;
    scope = "month";
    draw().catch((e) => toast(e.message));
  }
  if (
    el.closest("#bank") &&
    ["choice", "bin", "name", "account"].includes(el.name || el.id)
  ) {
    $("[name=on]").checked = false;
    $("#sample").hidden = true;
  }
};
root.onclick = async (e) => {
  const b = e.target.closest(
    "button[type=button],button[data-tab],button[data-scope],button[data-do]",
  );
  if (!b) return;
  try {
    const d = b.dataset;
    if (b.id === "preview") {
      const q = payload(data($("#bank")), 1000, crypto.randomUUID());
      $("#sample").hidden = false;
      return await window.QRCode.toCanvas($("canvas"), q, {
        width: 228,
        margin: 4,
      });
    }
    if (d.do === "logout") {
      await api("logout");
      return login();
    }
    if (d.retry) {
      const o = model.orders.find((o) => o.id === d.retry);
      if (
        !confirm(
          "Kiểm tra Telegram trước để tránh trùng đơn. Gửi lại với cùng mã?",
        )
      )
        return;
      await api("retry", { id: o.id, changed: o.changed });
    }
    if (d.tab) tab = d.tab;
    if (d.scope) {
      scope = d.scope;
      offset = 0;
    }
    if (d.do === "prev") offset = Math.max(0, offset - 50);
    if (d.do === "next") offset += 50;
    await draw();
  } catch (err) {
    toast(err.message);
  }
};
root.onsubmit = async (e) => {
  e.preventDefault();
  const f = e.target,
    x = data(f),
    b = f.querySelector("button:not([type=button])");
  b.disabled = true;
  try {
    if (f.id === "activate") {
      if (x.pass !== x.again) throw Error("Mật khẩu nhập lại chưa trùng khớp.");
      await api("activate", x);
      key = "";
    } else if (f.id === "signin") await api("login", x);
    else if (f.id === "bank") {
      await api("bank", { ...x, on: !!x.on });
    } else if (f.dataset.form === "driver")
      await api("driver", { ...x, id: f.dataset.id, active: !!x.active });
    else {
      const o = model.orders.find((v) => v.id === f.dataset.id);
      await api("update", {
        ...x,
        id: o.id,
        changed: o.changed,
        paid: !!x.paid,
      });
    }
    await draw();
    toast(f.id === "signin" ? "Đã đăng nhập" : "Đã lưu");
  } catch (err) {
    toast(err.message);
  } finally {
    b.disabled = false;
  }
};
document.querySelector('[data-act="menu"]').hidden = true;
draw().catch((e) => {
  login();
  if (!e.message.includes("đăng nhập")) toast(e.message);
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
