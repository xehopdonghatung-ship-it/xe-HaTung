import { fares, phone, idOK, isoVN, payload, statusName } from "./common.js";
const uuid = () => crypto.randomUUID();
const SOURCE_CODES = new Set(["maps_phan_rang","maps_cam_lam","facebook_organic","facebook_airport","tiktok_organic","zalo","whatsapp","offline_qr","google_ads","meta_ads"]);
export const normalizeBookingSource = v => typeof v === "string" && SOURCE_CODES.has(v) ? v : "unknown";
const json = (d, code = 200, h = {}) =>
  Response.json(d, {
    status: code,
    headers: {
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      ...h,
    },
  });
function check(ok, msg = "Dữ liệu chưa hợp lệ.", status = 400) {
  if (!ok) throw Object.assign(new Error(msg), { status });
}
const hex = (b) =>
  Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join(
    "",
  );
const bytes = (x) => new TextEncoder().encode(x);
export const hash = async (s) =>
  hex(await crypto.subtle.digest("SHA-256", bytes(s)));
async function derive(pass, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        iterations: 100000,
        salt: bytes(salt),
      },
      key,
      256,
    ),
  );
}
const safeEq = (a, b) => {
  if (!a || !b || a.length !== b.length) return false;
  let n = 0;
  for (let i = 0; i < a.length; i++) n |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return !n;
};
function clean(x, n, required = false) {
  let t =
    typeof x === "string"
      ? x
          .replace(/[\s\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]+/g, " ")
          .trim()
      : "";
  check((!required || t) && t.length <= n);
  return t;
}
function date(d, t) {
  check(typeof d === "string" && typeof t === "string", "Chọn đủ ngày và giờ.");
  const s = d + "T" + t;
  check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s), "Chọn đủ ngày và giờ.");
  const a = Date.parse(s + ":00+07:00");
  check(
    Number.isFinite(a) &&
      isoVN(a) === s &&
      a > Date.now() &&
      a < Date.now() + 366 * 86400000,
    "Vui lòng chọn giờ trong tương lai, tối đa 365 ngày.",
  );
  return a;
}
export function booking(x) {
  const r = fares.find((z) => z[0] === x.pickup && z[1] === x.drop);
  check(
    idOK(x.id) &&
      idOK(x.device) &&
      ["5", "7"].includes(x.car) &&
      ["one", "round"].includes(x.tripType),
  );
  const pickup = clean(x.pickup, 130, true), drop = clean(x.drop, 130, true);
  check(pickup.toLocaleLowerCase("vi") !== drop.toLocaleLowerCase("vi"), "Điểm đến cần khác điểm đón.");
  const max = x.car === "5" ? 4 : 6;
  check(
    (typeof x.pax === "string" || typeof x.pax === "number") &&
      /^[1-6]$/.test(String(x.pax)) && +x.pax <= max,
    "Số khách vượt sức chứa.",
  );
  const start = date(x.date, x.time),
    round = x.tripType === "round";
  if (round)
    check(date(x.returnDate, x.returnTime) > start, "Giờ về cần sau giờ đi.");
  const tel = phone(clean(x.phone, 30, true));
  check(/^(0\d{9,10}|\+[1-9]\d{7,14})$/.test(tel), "Kiểm tra số điện thoại.");
  const data = {
    id: x.id,
    name: clean(x.name, 75, true),
    phone: tel,
    car: x.car,
    pax: String(x.pax),
    pickup,
    drop,
    from: clean(x.from, 130, true),
    to: clean(x.to, 130, true),
    flight: clean(x.flight, 40),
    date: x.date,
    time: x.time,
    tripType: x.tripType,
    returnDate: round ? x.returnDate : "",
    returnTime: round ? x.returnTime : "",
    note: clean(x.note, 155),
    lang: "vi",
  };
  return { data, start, price: round ? null : (r?.[x.car === "5" ? 2 : 3] ?? null) };
}
// Existing Hà Tùng Pages API keeps the Telegram token and enforces its own UUID ledger.
export async function notify(
  data,
  send = (...args) => fetch(...args),
  detail = {},
  origin = "https://hatung-booking.pages.dev",
) {
  const { from, to, source: _source, ...message } = data;
  message.note = ["Đón tại " + from, "Trả tại " + to, data.note]
    .filter(Boolean)
    .join(" • ");
  try {
    const r = await send(origin + "/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify(message),
      redirect: "manual",
      signal: AbortSignal.timeout(15500),
    });
    detail.http = r.status;
    detail.format = r.headers.get("content-type")?.includes("json")
      ? "json"
      : "other";
    if ([400, 403, 405, 429, 503].includes(r.status)) return "failed";
    const body = await r.text();
    if (detail.format !== "json")
      detail.edge = body.match(/(?:error code: |Error )(1[0-9]{3})/)?.[1];
    const d = JSON.parse(body);
    if (
      ["delivery_uncertain", "id_conflict", "ledger_unavailable"].includes(
        d.code,
      )
    )
      detail.code = d.code;
    return r.ok &&
      d.ok === true &&
      d.state === "sent" &&
      (!d.requestId || d.requestId === data.id)
      ? "sent"
      : "uncertain";
  } catch (err) {
    detail.error = err.name;
    return "uncertain";
  }
}
export async function dispatch(data, env, detail = {}) {
  const token = env.TELEGRAM_BOT_TOKEN,
    chat = env.TELEGRAM_CHAT_ID;
  if (!token && !chat) {
    detail.transport = "pages";
    return await notify(data, undefined, detail);
  }
  if (!token || !chat) {
    detail.error = "incomplete";
    return "failed";
  }
  detail.transport = "telegram";
  const r = fares.find((x) => x[0] === data.pickup && x[1] === data.drop);
  const price = data.tripType === "one" ? r?.[data.car === "5" ? 2 : 3] : null;
  const text = [
    "HÀ TÙNG • ĐẶT XE",
    "Mã " + data.id,
    data.name + " • " + data.phone,
    data.pickup + " → " + data.drop,
    "Đón " + data.date + " · " + data.time + " tại " + data.from,
    "Trả tại " + data.to,
    data.tripType === "round"
      ? "Khứ hồi " + data.returnDate + " · " + data.returnTime
      : "Một chiều",
    "Xe " + data.car + " chỗ · " + data.pax + " khách",
    price ? price.toLocaleString("vi-VN") + "đ (cần xác nhận)" : "Cần báo giá",
    data.flight && "Chuyến bay " + data.flight,
    data.note && "Ghi chú " + data.note,
  ]
    .filter(Boolean)
    .join("\n");
  try {
    const res = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chat,
          text,
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(14000),
        redirect: "error",
      },
    );
    detail.http = res.status;
    const out = await res.json();
    if (res.ok && out.ok === true && out.result?.message_id) return "sent";
    return out.ok === false ? "failed" : "uncertain";
  } catch {
    detail.error = "transport";
    return "uncertain";
  }
}

function summary(row) {
  const d = JSON.parse(row.data);
  return {
    id: row.id,
    pickup: d.pickup,
    drop: d.drop,
    date: d.date,
    time: d.time,
    tripType: d.tripType,
    returnDate: d.returnDate,
    returnTime: d.returnTime,
    car: d.car,
    pax: d.pax,
    status: row.status,
    price: row.price,
    paid: row.paid,
    delivery: row.delivery,
    test: !!row.test,
  };
}
async function read(req) {
  check(
    req.body && Number(req.headers.get("Content-Length") || 0) <= 8192,
    "Yêu cầu quá dài.",
    413,
  );
  const reader = req.body.getReader(),
    buf = new Uint8Array(8192);
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    check(size + value.length <= 8192, "Yêu cầu quá dài.", 413);
    buf.set(value, size);
    size += value.length;
  }
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(buf.subarray(0, size)));
  } catch {
    check(false);
  }
  check(data && typeof data === "object" && !Array.isArray(data));
  return data;
}
export async function api(req, env) {
  try {
    const url = new URL(req.url),
      path = url.pathname.slice(5),
      db = env.DB,
      now = Date.now();
    check(url.protocol === "https:", "Cần kết nối HTTPS.", 403);
    check(req.method === "POST", "Cần gửi biểu mẫu.", 405);
    check(
      req.headers.get("Origin") === url.origin &&
        /^application\/json(?:;|$)/i.test(
          req.headers.get("Content-Type") || "",
        ),
      "Nguồn không hợp lệ.",
      403,
    );
    const x = await read(req);
    const stmt = (q, ...v) => db.prepare(q).bind(...v);
    const one = (...a) => stmt(...a).first();
    const many = async (...a) => (await stmt(...a).all()).results;
    const run = (...a) => stmt(...a).run();
    const conf = async (k) =>
      (await one("SELECT v FROM config WHERE k=?", k))?.v;
    const put = (k, v) =>
      stmt(
        "INSERT INTO config(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",
        k,
        v,
      );
    const event = (id, n) =>
      stmt("INSERT INTO events(order_id,event,at) VALUES(?,?,?)", id, n, now);
    const ip = req.headers.get("CF-Connecting-IP") || "local";
    async function limit(group, max, value = ip) {
      const k = await hash(
        group + "|" + value + "|" + Math.floor(now / 600000),
      );
      const v = await run(
        "INSERT INTO limits(k,hits,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET hits=hits+1 WHERE hits<?",
        k,
        now + 600000,
        max,
      );
      check(
        v.meta.changes,
        "Quá nhiều lần thử. Vui lòng chờ 10 phút hoặc gọi Hà Tùng.",
        429,
      );
      if (Math.random() < 0.03)
        await db.batch([
          stmt("DELETE FROM limits WHERE expires<?", now),
          stmt("DELETE FROM sessions WHERE expires<?", now),
        ]);
    }
    const order = (id) => one("SELECT * FROM orders WHERE id=?", id);
    async function deliver(id, data) {
      const detail = {};
      const out = await dispatch(data, env, detail);
      await db.batch([
        stmt("UPDATE orders SET delivery=? WHERE id=?", out, id),
        event(id, "telegram:" + out + " " + JSON.stringify(detail)),
      ]);
      return out;
    }
    // The owner must explicitly allow a particular unsent test in D1. The
    // originating device can claim that grant once, with no public enqueue.
    if (path === "retry-test") {
      await limit("retry-test", 3);
      check(idOK(x.id) && idOK(x.device));
      const row = await order(x.id);
      check(
        row?.test === 1 &&
          row.status === "new" &&
          row.delivery === "approved_retry" &&
          safeEq(row.device, await hash(x.device)),
        "Không có quyền thử lại.",
        403,
      );
      const data = JSON.parse(row.data);
      check(
        data.id === x.id &&
          data.phone === "0000000000" &&
          data.name === "KIỂM TRA – KHÔNG ĐIỀU XE",
      );
      const claim = await run(
        "UPDATE orders SET delivery='pending',changed=? WHERE id=? AND device=? AND test=1 AND status='new' AND delivery='approved_retry'",
        now,
        x.id,
        row.device,
      );
      check(claim.meta.changes, "Đã xử lý.", 409);
      const sent = await deliver(x.id, data);
      await run(
        "UPDATE orders SET status='canceled' WHERE id=? AND test=1",
        x.id,
      );
      return json({ delivery: sent });
    }

    if (path === "book") {
      const { data, start, price } = booking(x),
        raw = JSON.stringify(data),
        fp = await hash(raw),
        device = await hash(x.device);
      await limit("book", 8);
      const old = await order(data.id);
      if (old) {
        check(
          safeEq(old.fingerprint, fp) && safeEq(old.device, device),
          "Mã yêu cầu đã dùng.",
          409,
        );
        return json({...summary(old), conversionEligible:false});
      }
      await limit("phone", 4, data.phone);
      const test = Number(
        data.name === "KIỂM TRA – KHÔNG ĐIỀU XE" && data.phone === "0000000000",
      );
      check(test || !/^0+$/.test(data.phone), "Kiểm tra số điện thoại.");
      const add = await run(
        "INSERT OR IGNORE INTO orders(id,created,fingerprint,device,ride,data,price,changed,test) VALUES(?,?,?,?,?,?,?,?,?)",
        data.id,
        now,
        fp,
        device,
        isoVN(start),
        JSON.stringify({...data, source: normalizeBookingSource(x.attribution)}),
        price,
        now,
        test,
      );
      check(add.meta.changes, "Đang xử lý yêu cầu. Hãy xem Chuyến đi.", 409);
      await deliver(data.id, data);
      const final = await order(data.id);
      return json({...summary(final), conversionEligible: final.delivery === "sent" && !final.test}, 201);
    }
    if (path === "history" || path === "trip" || path === "qr") {
      await limit("lookup", 50);
      if (path === "history") {
        check(idOK(x.device));
        return json(
          (
            await many(
              "SELECT * FROM orders WHERE device=? ORDER BY created DESC LIMIT 100",
              await hash(x.device),
            )
          ).map(summary),
        );
      }
      check(idOK(x.id), "Mã chuyến không hợp lệ.");
      const row = await order(x.id);
      check(
        row &&
          ((idOK(x.device) && safeEq(row.device, await hash(x.device))) ||
            safeEq(phone(x.phone), JSON.parse(row.data).phone)),
        "Không tìm thấy chuyến với thông tin này.",
        404,
      );
      if (path === "trip") return json(summary(row));
      check(
        row.price &&
          !row.paid &&
          !row.test &&
          ["confirmed", "running", "done"].includes(row.status),
        "Chuyến chưa đến bước thanh toán.",
        409,
      );
      const b = JSON.parse((await conf("bank")) || "null");
      check(b?.on, "Chưa có mã QR. Vui lòng liên hệ Hà Tùng.", 409);
      return json({
        bank: b,
        amount: row.price,
        qr: payload(b, row.price, row.id),
      });
    }
    const session = await hash(
      (req.headers.get("Cookie") || "").match(
        /(?:^|;\s*)__Host-ht=([0-9a-f-]{36})(?:;|$)/,
      )?.[1] || "",
    );
    const cookie = (val, sec) => ({
      "Set-Cookie":
        "__Host-ht=" +
        val +
        "; Max-Age=" +
        sec +
        "; Path=/; Secure; HttpOnly; SameSite=Strict",
    });
    async function auth(p) {
      const [salt, expected] = ((await conf("password")) || "").split(".");
      check(
        salt &&
          typeof p === "string" &&
          safeEq(expected, await derive(p, salt)),
        "Mật khẩu không đúng hoặc chưa kích hoạt.",
        401,
      );
    }
    if (path === "activate" || path === "login") {
      await limit("auth", 8);
      if (path === "activate") {
        check(
          typeof x.pass === "string" &&
            x.pass.length >= 12 &&
            x.pass.length <= 128,
          "Mật khẩu cần 12–128 ký tự.",
        );
        const h = await hash(String(x.key)),
          salt = uuid();
        check(
          safeEq(h, await conf("setup")) && !(await conf("password")),
          "Mã kích hoạt không đúng hoặc đã dùng.",
          401,
        );
        const p = salt + "." + (await derive(x.pass, salt));
        const result = await db.batch([
          stmt(
            "INSERT OR IGNORE INTO config(k,v) SELECT 'password',? WHERE EXISTS(SELECT 1 FROM config WHERE k='setup' AND v=?)",
            p,
            h,
          ),
          stmt("DELETE FROM config WHERE k='setup' AND v=?", h),
        ]);
        check(result[0].meta.changes, "Đã kích hoạt.", 409);
      } else await auth(x.pass);
      const token = uuid();
      await run(
        "INSERT INTO sessions VALUES(?,?)",
        await hash(token),
        now + 28800000,
      );
      return json({ ok: true }, 200, cookie(token, 28800));
    }
    if (path === "logout") {
      await run("DELETE FROM sessions WHERE token=?", session);
      return json({ ok: true }, 200, cookie("", 0));
    }
    check(
      await one(
        "SELECT 1 FROM sessions WHERE token=? AND expires>?",
        session,
        now,
      ),
      "Vui lòng đăng nhập.",
      401,
    );
    if (path === "overview") {
      const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(x.month)
        ? x.month
        : isoVN().slice(0, 7);
      const drivers = await many(
        "SELECT * FROM drivers ORDER BY active DESC,name",
      );
      const stats = await one(
        "SELECT count(*) AS trips,coalesce(sum(CASE WHEN status='done' THEN price ELSE 0 END),0) AS revenue,coalesce(sum(CASE WHEN paid=1 AND status='done' THEN price ELSE 0 END),0) AS collected FROM orders WHERE test=0 AND ride LIKE ? AND status!='canceled'",
        month + "%",
      );
      const offset = Math.max(0, parseInt(x.offset) || 0);
      const where =
        x.scope === "new"
          ? "status='new'"
          : x.scope === "all"
            ? "1=1"
            : "ride LIKE ?";
      const rows = await many(
        "SELECT id,ride,data,price,status,paid,driver,delivery,changed,test FROM orders WHERE " +
          where +
          " ORDER BY created DESC LIMIT 51 OFFSET ?",
        ...(where.includes("?") ? [month + "%"] : []),
        offset,
      );
      return json({
        month,
        drivers,
        stats,
        more: rows.length > 50,
        orders: rows
          .slice(0, 50)
          .map((r) => ({ ...r, data: JSON.parse(r.data) })),
        bank: JSON.parse((await conf("bank")) || "null"),
      });
    }
    if (path === "bank") {
      await limit("change", 6);
      await auth(x.pass);
      const bank = {
        bin: clean(x.bin, 6, true),
        account: clean(x.account, 25, true),
        name: clean(x.name, 75, true).toUpperCase(),
        on: x.on === true,
      };
      check(
        /^970\d{3}$/.test(bank.bin) && /^\d{4,25}$/.test(bank.account),
        "Kiểm tra BIN và số tài khoản.",
      );
      await db.batch([
        put("bank", JSON.stringify(bank)),
        event(null, "bank updated"),
      ]);
      return json({ ok: true });
    }
    if (path === "driver") {
      const d = {
        id: x.id || uuid(),
        name: clean(x.name, 65, true),
        phone: phone(x.phone),
        plate: clean(x.plate, 17, true).toUpperCase(),
      };
      check(
        idOK(d.id) && /^0\d{9,10}$/.test(d.phone),
        "Kiểm tra số điện thoại tài xế.",
      );
      await run(
        "INSERT INTO drivers(id,name,phone,plate,active) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,phone=excluded.phone,plate=excluded.plate,active=excluded.active",
        d.id,
        d.name,
        d.phone,
        d.plate,
        Number(!!x.active),
      );
      return json({ ok: true });
    }
    if (path === "update" || path === "retry") {
      check(idOK(x.id));
      const row = await order(x.id);
      check(
        row && row.changed === x.changed,
        "Đơn đã thay đổi. Tải lại để kiểm tra.",
        409,
      );
      if (path === "retry") {
        check(
          !row.test &&
            row.status === "new" &&
            row.delivery !== "sent" &&
            (row.delivery !== "pending" || row.changed < now - 60000),
        );
        const a = await run(
          "UPDATE orders SET delivery='pending',changed=? WHERE id=? AND changed=?",
          now,
          x.id,
          row.changed,
        );
        check(a.meta.changes);
        return json({ delivery: await deliver(x.id, JSON.parse(row.data)) });
      }
      check(Object.hasOwn(statusName, x.status));
      const price = x.price === "" ? null : Number(x.price);
      check(
        (price === null && ["new", "canceled"].includes(x.status)) ||
          (Number.isSafeInteger(price) && price > 0 && price < 100000000),
        "Cần nhập giá hợp lệ.",
      );
      check(
        !x.paid || !["canceled", "new"].includes(x.status),
        "Kiểm tra trạng thái thu tiền.",
      );
      if (x.driver)
        check(
          await one(
            "SELECT 1 FROM drivers WHERE id=? AND (active=1 OR id=?)",
            x.driver,
            row.driver,
          ),
          "Tài xế không khả dụng.",
        );
      const v = await run(
        "UPDATE orders SET status=?,price=?,driver=?,paid=?,changed=? WHERE id=? AND changed=?",
        x.status,
        price,
        x.driver || null,
        Number(!!x.paid),
        now,
        x.id,
        row.changed,
      );
      check(v.meta.changes, "Đơn vừa được điều chỉnh. Vui lòng tải lại.", 409);
      await event(
        x.id,
        "update " + x.status + " " + price + " " + Number(!!x.paid),
      ).run();
      return json({ ok: true });
    }
    return json({ error: "Không tìm thấy." }, 404);
  } catch (e) {
    return json(
      {
        error: e.status
          ? e.message
          : "Chưa thể xử lý. Hãy kiểm tra Chuyến đi trước khi thử lại.",
      },
      e.status || 503,
    );
  }
}

