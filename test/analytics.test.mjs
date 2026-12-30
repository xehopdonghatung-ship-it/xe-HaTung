import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const code=readFileSync(new URL('../public/analytics.js',import.meta.url),'utf8');
const createContext=(url,{referrer='',store=new Map(),now=1000000,blockedHistory=false}={})=>{
 const loaded=[],listeners={},window={},loc=new URL(url);
 class Clock extends Date{static now(){return now;}}
 const c={window,location:loc,Date:Clock,URL,sessionStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 history:{state:null,replaceState:(state,title,path)=>{if(blockedHistory)throw Error('blocked');loc.href=new URL(path,loc.origin).href;}},
 document:{title:'Hà Tùng',referrer,addEventListener:(e,fn)=>listeners[e]=fn,createElement:()=>({}),head:{append:s=>loaded.push(s)}}};
 runInNewContext(code,c);return {...c,loaded,listeners,store};
};
const commands=(c,type)=>Array.from(c.window.dataLayer||[]).filter(x=>x[0]===type);
const valid='utm_source=google&utm_medium=cpc&utm_campaign=ecosystem_30d&utm_content=google_ads';
test('V6.2 one loader, GA and AW config once, all custom events explicitly route to GA, preview off',()=>{
 for(const host of ['localhost','127.0.0.1','xe-hatung.xehopdonghatung.workers.dev','preview.chatgpt.site']){
  const c=createContext('https://'+host+'/');assert.equal(c.window.htTrack,undefined);assert.equal(c.window.dataLayer,undefined);assert.equal(c.loaded.length,0);
 }
 const c=createContext('https://hatungxehopdong.com/?'+valid,{referrer:'https://www.facebook.com/?private=ignored'});
 assert.equal(c.loaded.length,1);assert.equal(c.loaded[0].src,'https://www.googletagmanager.com/gtag/js?id=G-D088MCH80Y');
 assert.deepEqual(commands(c,'config').map(x=>x[1]),['G-D088MCH80Y','AW-18371642271']);
 for(const event of ['click_to_call','click_to_zalo','click_to_whatsapp','booking_click','booking_form_open','booking_request_saved','generate_lead'])
 c.window.htTrack(event,{eligible:true,currency:'VND',value:500000,phone:'0900000000',name:'Private',note:'Private address',page_location:'https://bad.test/'});
 assert.equal(commands(c,'event').length,7);
 for(const event of commands(c,'event')){assert.equal(event[2].send_to,'G-D088MCH80Y');assert.equal(event[2].page_location,'https://hatungxehopdong.com/');assert.equal(event[2].page_referrer,'https://www.facebook.com');assert.equal(event[2].phone,undefined);assert.equal(event[2].value,undefined);}
 runInNewContext(code,c);
 assert.equal(c.loaded.length,1);assert.equal(commands(c,'config').length,2);assert.equal(commands(c,'event').length,7);
 assert.equal(commands(c,'config')[0][2].campaign_source,'google');
 assert.equal(c.window.htGetBookingAttribution(),'google_ads');
});
test('V6.2 exact UTM attribution lasts 30 minutes, strips arbitrary URL/referrer/terms, stores no click ID',()=>{
 const opaque='Abcde0123456789_FakeToken99';
 const store=new Map(),c=createContext('https://hatungxehopdong.com/?'+valid+'&utm_term='+encodeURIComponent('xe đi sân bay')+'&gclid='+opaque+'&email=person@example.com#private',{referrer:'https://personal-info.example.com/private',store,now:1000000});
 assert.ok(c.location.search.includes('gclid='+opaque));assert.ok(!c.location.search.includes('email'));assert.equal(c.location.hash,'');
 const cfg=commands(c,'config')[0][2];assert.equal(cfg.campaign_term,'xe đi sân bay');assert.equal(cfg.page_referrer,'');
 const recorded=JSON.stringify(c.window.dataLayer);assert.ok(!recorded.includes(opaque));assert.ok(!recorded.includes('personal-info'));assert.ok(!recorded.includes('person@example'));
 assert.equal(store.get('ht-source-v2'),JSON.stringify({channel:'google_ads',at:1000000}));assert.ok(!JSON.stringify([...store]).includes(opaque));
 const later=createContext('https://hatungxehopdong.com/bang-gia',{store,now:1000000+1799999});assert.equal(later.window.htGetBookingAttribution(),'google_ads');
 const expired=createContext('https://hatungxehopdong.com/bang-gia',{store,now:1000000+1800000});assert.equal(expired.window.htGetBookingAttribution(),'unknown');
 const bad=createContext('https://hatungxehopdong.com/?'+valid+'&utm_campaign=private&utm_term=secret&gclid=0900000000&name=PRIVATE');
 assert.equal(bad.window.htGetBookingAttribution(),'unknown');assert.equal(bad.location.search,'');
 const unknownTerm=createContext('https://hatungxehopdong.com/?'+valid+'&utm_term=private-address');
 assert.equal(commands(unknownTerm,'config')[0][2].campaign_term,undefined);assert.ok(!unknownTerm.location.search.includes('private-address'));
 const clickOnly=createContext('https://hatungxehopdong.com/?gbraid='+opaque);
 assert.equal(clickOnly.window.htGetBookingAttribution(),'unknown');assert.ok(!JSON.stringify(clickOnly.window.dataLayer).includes(opaque));
 const blocked=createContext('https://hatungxehopdong.com/?name=private',{blockedHistory:true});
 assert.equal(blocked.loaded.length,0);assert.equal(blocked.window.htTrack,undefined);
});

test('V6.5.4 Tag Assistant preserves a fresh single timestamp while cleaning unrelated data; one config page view; no manual event',()=>{
 const debug='1798590953123';
 const url='https://hatungxehopdong.com/?gtm_debug='+debug;
 const c=createContext(url,{now:Number(debug)+1000});
 assert.equal(c.location.href,url);
 assert.equal(c.loaded.length,1);
 assert.equal(commands(c,'config')[0][2].debug_mode,true);
 assert.equal(commands(c,'config')[1][2].debug_mode,undefined);
 assert.equal(commands(c,'config')[0][2].send_page_view,true);
 assert.equal(commands(c,'config')[1][2].send_page_view,false);
 c.window.htTrack('page_view');c.window.htTrack('page_view');
 c.window.htTrack('booking_request_saved');c.window.htTrack('generate_lead',{eligible:true});
 assert.deepEqual(commands(c,'event').map(e=>e[1]),[]);
 const e=commands(c,'config')[0][2];assert.equal(e.debug_mode,true);assert.equal(e.page_location,'https://hatungxehopdong.com/');
 assert.ok(!JSON.stringify(c.window.dataLayer).includes(debug));
 const dirty=createContext(url+'&name=Jane&phone=0000000000#private',{now:Number(debug)+1000});
 assert.equal(dirty.location.href,url);assert.ok(!JSON.stringify(dirty.window.dataLayer).includes('Jane'));
 for(const variant of [url+'&gtm_debug='+debug,url.replace(debug,'private'),url.replace(debug,'1234567890123')]){
  const bad=createContext(variant,{now:Number(debug)+1000});assert.equal(bad.location.search,'');assert.equal(commands(bad,'config')[0][2].debug_mode,undefined);
 }
 const live=createContext('https://hatungxehopdong.com/',{now:Number(debug)+1000});
 live.window.htTrack('page_view');live.window.htTrack('generate_lead');live.window.htTrack('generate_lead',{eligible:true});
 assert.deepEqual(commands(live,'event').map(e=>e[1]),['generate_lead']);
 assert.equal(commands(live,'event')[0][2].debug_mode,undefined);
 const preview=createContext('https://preview.chatgpt.site/?gtm_debug='+debug,{now:Number(debug)+1000});assert.equal(preview.loaded.length,0);assert.equal(preview.window.htTrack,undefined);
});


test('V6.5.4 never initializes tracking on private admin/API paths even if script is loaded',()=>{
 for(const path of ['/quan-tri','/quan-tri/login','/admin.js','/api','/api/book']){
  const c=createContext('https://hatungxehopdong.com'+path);assert.equal(c.loaded.length,0);assert.equal(c.window.dataLayer,undefined);
 }
});
