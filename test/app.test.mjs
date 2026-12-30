import test from "node:test";
import assert from "node:assert/strict";
import { testDb } from "./local.mjs";
import { api, booking, hash, notify } from "../src/api.js";
import { fares, search, isoVN, payload } from "../src/common.js";
const db = testDb(),
  origin = "https://local.test";
let cookie = "",
  sent = 0;
const submit = async (p, data, code = 200, auth = cookie) => {
  const r = await api(
    new Request(origin + "/api/" + p, {
      method: "POST",
      headers: { "Content-Type": "application/json", origin, cookie: auth },
      body: JSON.stringify(data),
    }),
    { DB: db },
  );
  const d = await r.json();
  assert.equal(r.status, code, p + " " + JSON.stringify(d));
  if (r.headers.has("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  return d;
};
const x = {
  name: "Nội bộ",
  device: crypto.randomUUID(),
  id: crypto.randomUUID(),
  phone: "0900000000",
  pickup: "Sân bay Cam Ranh",
  drop: "Phan Rang",
  car: "5",
  pax: "2",
  date: isoVN(Date.now() + 172800000).split("T")[0],
  time: "12:00",
  tripType: "one",
  from: "Ga quốc nội",
  to: "Trung tâm",
  price: 1,
};
test("Current live fares retain 74 distinct pairs and all 148 server prices", async () => {
  assert.equal(new Set(fares.map((r) => r[0] + "|" + r[1])).size, 74);
  assert.equal(
    await hash(JSON.stringify(fares)),
    "b5a9fcadf270fd552b44409d90a1961bc6e5e242ec133cba0d7221cb25c141de",
  );
  for (const [pickup, drop, p5, p7] of fares)
    for (const [car, p] of [
      ["5", p5],
      ["7", p7],
    ])
      assert.equal(booking({ ...x, pickup, drop, car }).price, p);
  assert.ok(search("cxr phan rang", fares).length === 2);
  assert.equal(search("vinh hy", ["Vĩnh Hy", "Phan Rang"]).length, 1);
});
test("Reject invalid requests, validate times in Vietnam, quote returns separately", () => {
  for (const invalid of [
    { pax: 5 },
    { pax: ["2"] },
    { pax: [2] },
    { pax: true },
    { pax: 2.5 },
    { pax: null },
    { date: "2025-02-29" },
    { date: "2000-01-01" },
    { date: [x.date] },
    { time: [x.time] },
    { tripType: "round", returnDate: [x.date], returnTime: "17:00" },
    { tripType: "round", returnDate: x.date, returnTime: ["17:00"] },
    { car: "4" },
    { tripType: "round" },
    { drop: "" },
    { drop: x.pickup },
    { device: "" },
  ])
    assert.throws(() => booking({ ...x, ...invalid }));
  assert.equal(
    booking({
      ...x,
      tripType: "round",
      returnDate: x.date,
      returnTime: "17:00",
    }).price,
    null,
  );
});
test("API rejects insecure transport and untrusted origins before database access", async () => {
  for (const [url, origin, method, type, status] of [
    ["http://local.test", "http://local.test", "POST", "application/json", 403],
    ["https://local.test", "https://other.test", "POST", "application/json", 403],
    ["https://local.test", "https://local.test", "POST", "text/plain", 403],
    ["https://local.test", "https://local.test", "GET", "application/json", 405],
  ]) {
    const request = new Request(url + "/api/book", {
      method,
      headers: { origin, "Content-Type": type },
      ...(method === "POST" ? { body: JSON.stringify(x) } : {}),
    });
    const response = await api(request, {});
    assert.equal(response.status, status);
    assert.match(response.headers.get("Cache-Control"), /no-store/);
  }
  assert.equal(booking({ ...x, pax: 2 }).data.pax, "2");
  assert.equal(booking({ ...x, pax: "2" }).data.pax, "2");
});

test("D1, one-time setup, duplicate submission, private history, dispatch, QR, revenue", async () => {
  globalThis.fetch = async (url, opt) => {
    assert.equal(url, "https://hatung-booking.pages.dev/api/booking");
    sent++;
    return Response.json({
      ok: true,
      state: "sent",
      requestId: JSON.parse(opt.body).id,
    });
  };
  await submit("overview", {}, 401);
  const pass = crypto.randomUUID(),
    key = crypto.randomUUID();
  db.prepare("INSERT INTO config VALUES(?,?)")
    .bind("setup", await hash(key))
    .run();
  await submit("activate", { pass, key });
  await submit("activate", { pass, key }, 401);
  await submit("login", { pass });
  let r = await submit("book", x, 201);
  assert.equal(r.price, 500000);
  assert.equal(r.delivery, "sent");
  assert.equal(r.conversionEligible,true);
  assert.equal((await submit("book", x)).conversionEligible,false);
  assert.equal(sent, 1);
  await submit("book", { ...x, pax: 3 }, 409);
  assert.equal(
    (await submit("history", { device: crypto.randomUUID() })).length,
    0,
  );
  assert.equal((await submit("history", x)).length, 1);
  await submit("trip", { id: x.id, phone: "0900000001" }, 404);
  assert.equal(
    (await submit("trip", { id: x.id, phone: x.phone })).phone,
    undefined,
  );
  await submit("qr", x, 409);
  await submit("driver", {
    name: "Test",
    plate: "MẪU",
    phone: x.phone,
    active: true,
  });
  let info = await submit("overview", { month: x.date.slice(0, 7) });
  assert.equal(info.stats.revenue, 0);
  const change = {
    id: x.id,
    changed: info.orders[0].changed,
    status: "confirmed",
    driver: info.drivers[0].id,
    price: 500000,
  };
  await submit("update", change);
  const bank = { name: "Mẫu", bin: "970436", account: "0000000000", on: true };
  await submit("bank", { ...bank, pass });
  const result = await submit("qr", x);
  assert.equal(result.amount, 500000);
  assert.equal(result.qr, payload(bank, 500000, x.id));
  assert.match(result.qr, /QRIBFTTA530370454065000005802VN/);
  assert.equal(
    (await submit("overview", { month: x.date.slice(0, 7) })).stats.revenue,
    0,
  );
  const o = (await submit("overview", { month: x.date.slice(0, 7) })).orders[0];
  await submit("update", {
    ...change,
    changed: o.changed,
    status: "done",
    paid: true,
  });
  assert.equal(
    (await submit("overview", { month: x.date.slice(0, 7) })).stats.collected,
    500000,
  );
  await submit("qr", x, 409);
  await submit("logout", {});
  await submit("overview", {}, 401);
});
test("No false Telegram success", async () => {
  assert.equal(
    await notify(x, async () =>
      Response.json({ ok: true, state: "simulated" }),
    ),
    "uncertain",
  );
  assert.equal(
    await notify(x, async () => new Response("", { status: 503 })),
    "failed",
  );
});

test("Single authorized retry for the original test device, never on a new order", async () => {
  const demo = testDb(),
    dev = crypto.randomUUID(),
    id = crypto.randomUUID();
  const sample = {
    ...x,
    id,
    phone: "0000000000",
    name: "KIỂM TRA – KHÔNG ĐIỀU XE",
  };
  const post = (device) =>
    api(
      new Request(origin + "/api/retry-test", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin },
        body: JSON.stringify({ id, device }),
      }),
      { DB: demo },
    );
  demo
    .prepare(
      "INSERT INTO orders(id,device,status,created,changed,ride,data,delivery,test,fingerprint) VALUES(?,?,'new',1,1,'',?,'approved_retry',1,'')",
    )
    .bind(id, await hash(dev), JSON.stringify(sample))
    .run();
  let count = 0;
  globalThis.fetch = async (url, opt) => {
    assert.equal(JSON.parse(opt.body).id, id);
    count++;
    return Response.json({ ok: true, state: "sent", requestId: id });
  };
  assert.equal((await post(crypto.randomUUID())).status, 403);
  assert.equal((await post(dev)).status, 200);
  assert.equal((await post(dev)).status, 403);
  assert.equal(count, 1);
});
test("Direct Telegram accepts confirmed delivery only and does not fail over on timeout", async () => {
  const { dispatch } = await import("../src/api.js");
  const env = { TELEGRAM_CHAT_ID: "sample", TELEGRAM_BOT_TOKEN: "fixture" };
  let count = 0;
  globalThis.fetch = async (url, opt) => {
    count++;
    assert.equal(new URL(url).hostname, "api.telegram.org");
    return Response.json({ ok: true, result: { message_id: 42 } });
  };
  assert.equal(await dispatch(x, env), "sent");
  globalThis.fetch = async () => {
    count++;
    throw Error("mock error");
  };
  assert.equal(await dispatch(x, env), "uncertain");
  assert.equal(count, 2);
});

test("Custom routes keep contact and addresses and never accept a client price", () => {
  const result = booking({...x, pickup: "Khách sạn riêng <A>", drop: "Địa chỉ riêng B", price: 1});
  assert.equal(result.price, null);
  assert.equal(result.data.pickup, "Khách sạn riêng <A>");
  assert.equal(result.data.name, x.name);
  assert.equal(result.data.phone, x.phone);
  assert.equal(result.data.from, x.from);
  assert.equal(result.data.to, x.to);
});

test("Only first successful non-test booking is conversion eligible; mock test, failed and replay are not", async () => {
  let calls=0, fail=false;
  const db2=testDb();
  globalThis.fetch=async(url,opt)=>{
    calls++;
    if(fail)return new Response("",{status:503});
    return Response.json({ok:true,state:"sent",requestId:JSON.parse(opt.body).id});
  };
  const post=async(data)=>{
    const response=await api(new Request(origin+"/api/book",{method:"POST",headers:{"Content-Type":"application/json",origin},body:JSON.stringify(data)}),{DB:db2});
    assert.ok([200,201].includes(response.status));
    return await response.json();
  };
  let real={...x,id:crypto.randomUUID(),device:crypto.randomUUID(),phone:"0900000001"};
  assert.equal((await post(real)).conversionEligible,true);
  assert.equal((await post(real)).conversionEligible,false);
  let demo={...x,id:crypto.randomUUID(),device:crypto.randomUUID(),name:"KIỂM TRA – KHÔNG ĐIỀU XE",phone:"0000000000"};
  assert.equal((await post(demo)).conversionEligible,false);
  fail=true;
  let failing={...x,id:crypto.randomUUID(),device:crypto.randomUUID(),phone:"0900000002"};
  assert.equal((await post(failing)).conversionEligible,false);
  assert.equal((await post(failing)).conversionEligible,false);
  assert.equal(calls,3);
});
