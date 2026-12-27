import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {chromium} from 'playwright';
import worker from '../src/worker.js';
import {reconcileOrders} from '../reconcile-orders.mjs';

const origin='https://hatungxehopdong.com';
const tagged='?utm_source=google&utm_medium=organic&utm_campaign=ecosystem_30d&utm_content=maps_phan_rang';
const sql=new DatabaseSync(':memory:');
sql.exec(`CREATE TABLE orders (id TEXT PRIMARY KEY,created INTEGER,fingerprint TEXT,device TEXT,ride TEXT,data TEXT,price INTEGER,changed INTEGER,test INTEGER,delivery TEXT DEFAULT 'pending',status TEXT DEFAULT 'new',paid INTEGER DEFAULT 0);
CREATE TABLE limits(k TEXT PRIMARY KEY,hits INTEGER,expires INTEGER); CREATE TABLE sessions(token TEXT PRIMARY KEY,expires INTEGER); CREATE TABLE events(order_id TEXT,event TEXT,at INTEGER);`);
const db={prepare(q){const st=sql.prepare(q);return {bind(...v){return {first:async()=>st.get(...v)??null,all:async()=>({results:st.all(...v)}),run:async()=>({meta:{changes:st.run(...v).changes}})}}}},batch:async a=>Promise.all(a.map(x=>x.run()))};
const env={DB:db,TELEGRAM_BOT_TOKEN:'FAKE',TELEGRAM_CHAT_ID:'FAKE'};
const originalFetch=globalThis.fetch;
let notify=0, mockMode='sent', interceptedExternal=0, requests=[];
globalThis.fetch=async (url,options)=>{
 assert.match(String(url),/^https:\/\/api\.telegram\.org\/botFAKE\/sendMessage$/,'Server egress blocked: fake Telegram only');
 ++notify;
 assert.doesNotMatch(options.body,/utm_|gclid=|maps_phan_rang|google_ads/);
 return mockMode==='sent'?Response.json({ok:true,result:{message_id:1}}):Response.json({ok:false},{status:500});
};
const browser=await chromium.launch({headless:true});
function leads(page){return page.evaluate(()=>Array.from(window.dataLayer||[]).filter(x=>x[0]==='event'&&x[1]==='generate_lead').map(x=>x[2]));}
async function isolated(width){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
 await context.route('**/*',async route=>{
   const r=route.request(),url=new URL(r.url());
   if(url.origin!==origin){
     interceptedExternal++;
     // Never contact any Google, Ads, Telegram, Cloudflare or other external server.
     if(r.resourceType()==='script')return route.fulfill({status:200,contentType:'application/javascript',body:'/* staging mock, no network */'});
     return route.fulfill({status:204,body:''});
   }
   const headers=await r.allHeaders();
   const body=r.postDataBuffer();
   const request=new Request(r.url(),{method:r.method(),headers,body:body??undefined});
   if(url.pathname==='/api/book')requests.push(JSON.parse(body.toString()));
   const response=await worker.fetch(request,env);
   const bytes=Buffer.from(await response.arrayBuffer());
   return route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:bytes});
 });
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 return {context,page,errors};
}
const future=()=>new Date(Date.now()+3*86400000).toISOString().slice(0,10);
async function fill(page,name,phone){
 await page.locator('dialog.booking-modal[open] #order').waitFor();
 const f=page.locator('#order');
 await f.locator('[name="pickup"]').fill('Sân bay Cam Ranh');
 await f.locator('[name="drop"]').fill('Phan Rang');
 await f.locator('[name="name"]').fill(name);
 await f.locator('[name="phone"]').fill(phone);
 await f.locator('[name="date"]').fill(future());
 await f.locator('[name="time"]').fill('12:00');
 await f.locator('button[type="submit"]').click();
 await page.waitForURL(url=>url.hash==='#done');
}
async function layout(page,width,marker){
 const viewport=await page.evaluate(()=>({w:window.innerWidth,scroll:document.documentElement.scrollWidth,form:document.querySelector('#order')?.getBoundingClientRect().width??null}));
 assert.ok(viewport.scroll<=viewport.w+2,marker+' horizontal overflow: '+JSON.stringify(viewport));
 assert.ok(!viewport.form||viewport.form<=width+2,marker+' form overflow');
}
try{
 const {context,page,errors}=await isolated(390);
 await page.goto(origin+'/'+tagged+'&phone=0900000000#PRIVATE');
 await page.waitForFunction(()=>typeof window.htGetBookingAttribution==='function');
 assert.equal(await page.evaluate(()=>window.htGetBookingAttribution()),'maps_phan_rang');
 await layout(page,390,'390 homepage');
 await page.goto(origin+'/bang-gia');
 assert.equal(await page.evaluate(()=>window.htGetBookingAttribution()),'maps_phan_rang');
 await page.goto(origin+'/#book');
 await page.locator('#order').waitFor();
 await layout(page,390,'390 booking');
 await fill(page,'SYNTHETIC OFFLINE','0900000000');
 let events=await leads(page);assert.equal(events.length,1);
 assert.match(events[0].page_location,/utm_content=maps_phan_rang/);
 assert.doesNotMatch(JSON.stringify(events),/0900000000|PRIVATE|SYNTHETIC OFFLINE/);
 const first=requests[0];assert.equal(first.attribution,'maps_phan_rang');
 const replay=await page.evaluate(async body=>{const r=await fetch('/api/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,json:await r.json()};},first);
 assert.equal(replay.status,200);assert.equal(replay.json.conversionEligible,false);
 await page.evaluate(x=>window.htTrackBookingLead(x),replay.json);
 assert.equal((await leads(page)).length,1);assert.equal(notify,1);
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM orders').get().n,1);
 const row=sql.prepare('SELECT data,delivery,test,status FROM orders WHERE id=?').get(first.id);
 assert.equal(JSON.parse(row.data).source,'maps_phan_rang');
 assert.equal(row.delivery,'sent');assert.equal(row.test,0);
 assert.deepEqual(errors,[]);
 await context.close();
 console.log('PASS 390px: real form -> real Worker API -> mock D1 -> fake Telegram -> exactly one mock lead, preserved source; replay no lead');

 const checked=await isolated(360);
 await checked.page.goto(origin+'/?gclid=FAKE_CLICK_01'+tagged.replace('?','&')+'#book');
 await checked.page.locator('#order').waitFor();
 assert.equal(await checked.page.evaluate(()=>window.htGetBookingAttribution()),'google_ads');
 await layout(checked.page,360,'360 booking');
 await fill(checked.page,'KIỂM TRA – KHÔNG ĐIỀU XE','0000000000');
 assert.equal((await leads(checked.page)).length,0);
 assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM orders WHERE test=1').get().n,1);
 assert.deepEqual(checked.errors,[]);
 await checked.context.close();
 console.log('PASS 360px: synthetic test order excluded; Google click precedence retained');

 mockMode='failed';
 const failed=await isolated(430);
 await failed.page.goto(origin+'/#book');
 await failed.page.locator('#order').waitFor();
 await layout(failed.page,430,'430 booking');
 await fill(failed.page,'SYNTHETIC FAILED DELIVERY','0900000001');
 assert.equal((await leads(failed.page)).length,0);
 assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM orders WHERE delivery='failed'").get().n,1);
 assert.deepEqual(failed.errors,[]);
 await failed.context.close();
 console.log('PASS 430px: failed delivery not counted as conversion');
 const d1=sql.prepare('SELECT id,test,status,delivery,JSON_EXTRACT(data,\'$.source\') AS source FROM orders').all();
 const accepted=d1.find(r=>r.id===first.id);
 const sheet=[{id:accepted.id,test:0,status:'confirmed',source:'maps_phan_rang'},{id:'SYNTHETIC-SHEET-ONLY',test:0,status:'new',source:'unknown'}];
 const reconciled=reconcileOrders(d1,sheet);
 assert.equal(reconciled.testRows.d1,1);
 assert.ok(reconciled.statusMismatch.includes(first.id));
 assert.equal(reconciled.confirmedOrCompleted,0);
 assert.equal(reconciled.sheetOnly.length,1);
 console.log('PASS read-only exact booking-ID reconciliation with fake Sheet; no completed trip inferred');
 assert.ok(interceptedExternal>0);
 console.log('PASS external resource interception; no live browser request or real Telegram call; '+interceptedExternal+' stubbed external requests');
} finally {
 await browser.close(); globalThis.fetch=originalFetch; sql.close();
}
