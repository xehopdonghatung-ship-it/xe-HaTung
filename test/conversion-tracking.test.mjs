import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const code = read("../public/analytics.js");
function analytics({host="hatungxehopdong.com", storage=new Map(), blocked=false}={}) {
  const window = {};
  const url = new URL("https://" + host + "/xe-san-bay-cam-ranh-phan-rang?gclid=synthetic_123&gbraid=mock-456&wbraid=bad%40example.invalid&note=NEVER_SEND#private");
  const location = {hostname:host, href:url.href};
  const document = {title:"Mock route",referrer:"https://www.google.com/?q=private",addEventListener() {}};
  const sessionStorage = {
    getItem(k) { if (blocked) throw Error("blocked"); return storage.get(k) ?? null; },
    setItem(k,v) { if (blocked) throw Error("blocked"); storage.set(k,v); },
  };
  // Stubbed dataLayer: never load gtag.js or send a network request.
  runInNewContext(code,{window,location,document,sessionStorage,URL,Date});
  return {window, events:(name) => Array.from(window.dataLayer ?? []).filter(x=>x[0]==="event" && x[1]===name)};
}
test("attribution preserves only valid allowlisted click IDs; no arbitrary queries or hash", () => {
  const {window,events}=analytics();
  const config=Array.from(window.dataLayer).find(x=>x[0]==="config")[2];
  assert.equal(config.allow_google_signals,false);
  assert.equal(config.allow_ad_personalization_signals,false);
  assert.equal(config.send_page_view,false);
  const expected="https://hatungxehopdong.com/xe-san-bay-cam-ranh-phan-rang?gclid=synthetic_123&gbraid=mock-456";
  assert.equal(config.page_location,expected);
  assert.equal(events("page_view").length,1);
  assert.equal(events("page_view")[0][2].page_location,expected);
  assert.equal(events("page_view")[0][2].page_referrer,"https://www.google.com");
});
test("generate_lead is only sent once per successful non-test request, including reload", () => {
  const storage=new Map(), first=analytics({storage});
  const book=first.window.htTrackBookingLead;
  book({id:"test-id",delivery:"sent",test:true});
  book({id:"not-sent",delivery:"uncertain",test:false});
  book({id:"missing-test-flag",delivery:"sent"});
  book({id:"mock-order-a",delivery:"sent",test:false});
  book({id:"mock-order-a",delivery:"sent",test:false});
  assert.equal(first.events("generate_lead").length,1);
  assert.ok(!JSON.stringify(first.events("generate_lead")).includes("mock-order-a"));
  const reload=analytics({storage});
  reload.window.htTrackBookingLead({id:"mock-order-a",delivery:"sent",test:false});
  reload.window.htTrackBookingLead({id:"mock-order-b",delivery:"sent",test:false});
  assert.equal(reload.events("generate_lead").length,1);
});
test("blocked session storage cannot break booking; in-page dedup remains", () => {
  const {window,events}=analytics({blocked:true});
  window.htTrackBookingLead({id:"mock",delivery:"sent",test:false});
  window.htTrackBookingLead({id:"mock",delivery:"sent",test:false});
  assert.equal(events("generate_lead").length,1);
});
test("non-production hostname never initializes Analytics",()=>{
  assert.equal(analytics({host:"staging.invalid"}).window.dataLayer,undefined);
});
const workerSource=read("../src/worker.js")
  .replace('import { api } from "./api.js";','const api = () => { throw Error("API must not run in these tests"); };')
  .replace('import files from "../dist/assets.json" with { type: "json" };','const files = mockFiles;')
  .replace("export default {","globalThis.worker = {");
function worker() {
  const html=["text/html; charset=utf-8",Buffer.from("<html>mock</html>").toString("base64"),'"mock"'];
  const js=["application/javascript","",'"js"'];
  const mockFiles={"/":html,"/xe-san-bay-cam-ranh-phan-rang":html,"/xe-phan-rang-san-bay-cam-ranh":html,"/quan-tri":html,"/client.js":js};
  const ctx={mockFiles,URL,Response,Uint8Array,atob};
  runInNewContext(workerSource,ctx);
  return (path,opts={}) => ctx.worker.fetch(new Request("https://hatungxehopdong.com"+path,opts),{});
}
const allowed=["https://analytics.google.com","https://www.google.com","https://www.googletagmanager.com","https://stats.g.doubleclick.net"];
function connect(response) {
  return response.headers.get("Content-Security-Policy").split(";").find(x=>x.trim().startsWith("connect-src")).trim().split(/\s+/);
}
test("public HTML only permits exact additional connect origins, preserves baseline protection",async()=>{
  const fetch=worker();
  for(const path of ["/","/xe-san-bay-cam-ranh-phan-rang","/xe-phan-rang-san-bay-cam-ranh"]) {
    const r=await fetch(path);assert.equal(r.status,200);
    const c=connect(r);for(const o of allowed) assert.ok(c.includes(o));
    assert.ok(!c.includes("*"));assert.ok(!c.includes("https:"));
    const policy=r.headers.get("Content-Security-Policy");
    assert.ok(policy.includes("frame-ancestors 'none'"));
    assert.ok(policy.includes("form-action 'self'"));
    assert.ok(policy.includes("object-src 'none'"));
    assert.ok(!policy.includes("'unsafe-eval'"));
    assert.equal(r.headers.get("X-Content-Type-Options"),"nosniff");
  }
});
test("admin and JS asset retain original connect-src; no cache change",async()=>{
  const fetch=worker(), admin=await fetch("/quan-tri"), js=await fetch("/client.js");
  for(const r of [admin,js]) for(const o of allowed) assert.ok(!connect(r).includes(o));
  assert.equal(admin.headers.get("Cache-Control"),"private,no-store");
  assert.equal(admin.headers.get("X-Robots-Tag"),"noindex, nofollow");
  assert.equal(js.headers.get("Cache-Control"),"no-cache");
});
test("HEAD, ETag/304, redirects with click ID and 404 remain correct",async()=>{
  const fetch=worker();
  const head=await fetch("/",{method:"HEAD"});assert.equal(head.status,200);assert.equal(await head.text(),"");
  const notModified=await fetch("/",{headers:{"If-None-Match":'"mock"'}});assert.equal(notModified.status,304);
  const redir=await fetch("/xe-san-bay-cam-ranh-phan-rang/?gclid=mock");assert.equal(redir.status,308);
  assert.equal(redir.headers.get("Location"),"https://hatungxehopdong.com/xe-san-bay-cam-ranh-phan-rang?gclid=mock");
  const missing=await fetch("/not-found");assert.equal(missing.status,404);
  assert.equal(missing.headers.get("X-Robots-Tag"),"noindex, follow");
});
