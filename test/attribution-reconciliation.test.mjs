import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {api,normalizeBookingSource} from '../src/api.js';
const script=readFileSync(new URL('../public/analytics.js',import.meta.url),'utf8');
const URL0='https://hatungxehopdong.com';
const tagged='?utm_source=google&utm_medium=organic&utm_campaign=ecosystem_30d&utm_content=maps_phan_rang';
function page(path,store=new Map(),blocked=false) {
  const window={},location=new URL(URL0+path);
  const sessionStorage={getItem(k){if(blocked)throw Error('storage disabled');return store.get(k)??null},setItem(k,v){if(blocked)throw Error('storage disabled');store.set(k,v)}};
  const document={title:'Mock route',referrer:'https://www.google.com/?q=PRIVATE',addEventListener(){}};
  runInNewContext(script,{window,location,sessionStorage,document,URL,Date});
  return {w:window,events:(name)=>Array.from(window.dataLayer).filter(x=>x[0]==='event'&&x[1]===name)};
}
test('Maps UTM retained on internal navigation, sanitized GA4 lead and no personal data',()=>{
  const storage=new Map(),a=page('/'+tagged+'&phone=0000000000#PRIVATE',storage);
  assert.equal(a.w.htGetBookingAttribution(),'maps_phan_rang');
  const b=page('/xe-san-bay-cam-ranh-phan-rang',storage);
  assert.equal(b.w.htGetBookingAttribution(),'maps_phan_rang');
  b.w.htTrackBookingLead({id:'FAKE-01',delivery:'sent',test:false,conversionEligible:true});
  const lead=b.events('generate_lead')[0][2];
  assert.match(lead.page_location,/utm_content=maps_phan_rang/);
  assert.doesNotMatch(JSON.stringify(lead),/0000000000|PRIVATE|FAKE-01/);
});
test('duplicate or malicious UTM rejected, no arbitrary data',()=>{
  const a=page('/'+tagged+'&utm_source=evil&email=not-a-real-user%40example.invalid');
  assert.equal(a.w.htGetBookingAttribution(),'unknown');
  assert.equal(a.events('page_view')[0][2].page_location,URL0+'/');
});
test('Google click ID takes precedence over conflicting tagged source',()=>{
  const store=new Map(),a=page('/'+tagged+'&gclid=mock_Click_A',store);
  assert.equal(a.w.htGetBookingAttribution(),'google_ads');
  const b=page('/bang-gia',store);
  assert.equal(b.w.htGetBookingAttribution(),'google_ads');
  b.w.htTrackBookingLead({id:'FAKE-02',delivery:'sent',test:false,conversionEligible:true});
  assert.match(b.events('generate_lead')[0][2].page_location,/gclid=mock_Click_A/);
  assert.doesNotMatch(b.events('generate_lead')[0][2].page_location,/maps_phan_rang/);
});
test('expired browser context and storage failures safe',()=>{
  const store=new Map();page('/'+tagged,store);
  const old=JSON.parse(store.get('ht-source-v1'));old.at=Date.now()-31*60*1000;store.set('ht-source-v1',JSON.stringify(old));
  assert.equal(page('/bang-gia',store).w.htGetBookingAttribution(),'unknown');
  assert.equal(page('/'+tagged,new Map(),true).w.htGetBookingAttribution(),'maps_phan_rang');
});
test('server blocks replay lead; booking source finite codes only',()=>{
  const a=page('/'+tagged);a.w.htTrackBookingLead({id:'FAKE-03',delivery:'sent',test:false,conversionEligible:false});
  assert.equal(a.events('generate_lead').length,0);
  for(const source of ['maps_phan_rang','maps_cam_lam','facebook_organic','facebook_airport','tiktok_organic','zalo','whatsapp','offline_qr','google_ads','meta_ads'])assert.equal(normalizeBookingSource(source),source);
  for(const source of [null,{},'google_ads?email=private','0000000000','arbitrary'])assert.equal(normalizeBookingSource(source),'unknown');
});
function d1() {
  const sql=new DatabaseSync(':memory:');
  sql.exec(`CREATE TABLE orders (id TEXT PRIMARY KEY,created INTEGER,fingerprint TEXT,device TEXT,ride TEXT,data TEXT,price INTEGER,changed INTEGER,test INTEGER,delivery TEXT DEFAULT 'pending',status TEXT DEFAULT 'new',paid INTEGER DEFAULT 0);
  CREATE TABLE limits(k TEXT PRIMARY KEY,hits INTEGER,expires INTEGER);
  CREATE TABLE sessions(token TEXT PRIMARY KEY,expires INTEGER);
  CREATE TABLE events(order_id TEXT,event TEXT,at INTEGER);`);
  const db={prepare(q){const st=sql.prepare(q);return {bind(...v){return {first:async()=>st.get(...v)??null,all:async()=>({results:st.all(...v)}),run:async()=>({meta:{changes:st.run(...v).changes}})}}}},batch:async a=>Promise.all(a.map(x=>x.run()))};
  return {sql,db};
}
const fixture=(id,attribution='maps_phan_rang')=>({id,device:'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',pickup:'Sân bay Cam Ranh',drop:'Phan Rang',from:'TEST PICKUP',to:'TEST DROP',car:'5',tripType:'one',pax:1,date:new Date(Date.now()+86400000*2).toISOString().slice(0,10),time:'12:00',phone:'0900000000',name:'SYNTHETIC',note:'',flight:'',attribution});
const request=x=>new Request(URL0+'/api/book',{method:'POST',headers:{Origin:URL0,'Content-Type':'application/json'},body:JSON.stringify(x)});
test('actual booking API with in-memory D1 and fake Telegram: first accepted, replay excluded, source immutable, test excluded',async()=>{
  const {sql,db}=d1(),original=globalThis.fetch;let notify=0;
  globalThis.fetch=async (url,opts)=>{assert.match(String(url),/^https:\/\/api\.telegram\.org\/botFAKE/);notify++;assert.doesNotMatch(opts.body,/gclid=|source=|utm_/);return Response.json({ok:true,result:{message_id:1}})};
  const env={DB:db,TELEGRAM_BOT_TOKEN:'FAKE',TELEGRAM_CHAT_ID:'FAKE'};
  try{
    const x=fixture('11111111-1111-4111-8111-111111111111');
    const first=await api(request(x),env);assert.equal(first.status,201);assert.equal((await first.json()).conversionEligible,true);
    x.attribution='meta_ads';const replay=await api(request(x),env);assert.equal(replay.status,200);assert.equal((await replay.json()).conversionEligible,false);
    assert.equal(notify,1);
    const row=sql.prepare('SELECT data FROM orders WHERE id=?').get(x.id);assert.equal(JSON.parse(row.data).source,'maps_phan_rang');
    const y={...fixture('22222222-2222-4222-8222-222222222222'),name:'KIỂM TRA – KHÔNG ĐIỀU XE',phone:'0000000000'};
    let result=await api(request(y),env);assert.equal(result.status,201);assert.equal((await result.json()).conversionEligible,false);
    assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM orders').get().n,2);
  }finally{globalThis.fetch=original;sql.close()}
});
