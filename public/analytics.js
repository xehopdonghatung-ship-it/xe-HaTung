// V6.5.4: one Google tag, two configured destinations; receipt must be verified after release.
// Custom events receive allowlisted channel codes and no booking fields, click IDs or arbitrary URLs.
(() => {
if (location.hostname !== 'hatungxehopdong.com' || location.origin !== 'https://hatungxehopdong.com' || window.__htAnalyticsInitialized || /^\/(?:quan-tri|admin|api)(?:[\/.]|$)/.test(location.pathname)) return;
const GA='G-D088MCH80Y', AW='AW-18371642271', ttl=30*60*1000, cacheKey='ht-source-v2';
const entries=[
 ['google','organic','ecosystem_30d','maps_phan_rang','maps_phan_rang'],
 ['google','organic','ecosystem_30d','maps_cam_lam','maps_cam_lam'],
 ['facebook','social','ecosystem_30d','facebook_page','facebook_organic'],
 ['facebook','social','ecosystem_30d','facebook_airport','facebook_airport'],
 ['tiktok','social','ecosystem_30d','tiktok_bio','tiktok_organic'],
 ['zalo','social','ecosystem_30d','zalo','zalo'],
 ['whatsapp','social','ecosystem_30d','whatsapp','whatsapp'],
 ['offline','qr','ecosystem_30d','qr_website','offline_qr'],
 ['google','cpc','ecosystem_30d','google_ads','google_ads'],
 ['facebook','cpc','ecosystem_30d','meta_v4','meta_ads']
];
const terms=new Set(['xe phan rang đi sân bay cam ranh','taxi phan rang đi sân bay cam ranh','taxi sân bay cam ranh về phan rang','xe sân bay cam ranh về ninh thuận','taxi ninh thuận đi sân bay cam ranh','xe đưa đón sân bay cam ranh','taxi phan rang','taxi ninh thuận','xe đi sân bay']);
const keys=['utm_source','utm_medium','utm_campaign','utm_content'];
const exact=(params,key)=>params.getAll(key).length===1?params.get(key):'';
const entry=new URL(location.href||location.origin+location.pathname+(location.search||'')+(location.hash||''));
const row=entries.find(r=>keys.every((key,i)=>exact(entry.searchParams,key)===r[i]));
const rawTerm=exact(entry.searchParams,'utm_term');
const term=row?.[4]==='google_ads'&&terms.has(rawTerm)?rawTerm:'';
const clickKeys=['gclid','gbraid','wbraid'];
const safeUrl=new URL(entry.origin+entry.pathname);
// Tag Assistant adds this numeric diagnostic signal to an explicit preview session.
// Preserve only a single timestamp-shaped value so URL cleanup itself does not
// manufacture another history event or break the Tag Assistant handshake.
const debugParam=exact(entry.searchParams,'gtm_debug');
const debugMode=/^[0-9]{13}$/.test(debugParam)&&Math.abs(Date.now()-Number(debugParam))<=86400000;
if(debugMode)safeUrl.searchParams.set('gtm_debug',debugParam);
if(row)keys.forEach((key,i)=>safeUrl.searchParams.set(key,row[i]));
if(term)safeUrl.searchParams.set('utm_term',term);
// Only let the Google SDK inspect syntactically opaque native click tokens
// in the address bar. App code never stores or forwards the token elsewhere.
// Syntax is not proof of authenticity; Google alone determines attribution.
let clickPresent=false;
for(const key of clickKeys){
 const v=exact(entry.searchParams,key);
 if(/^[A-Za-z0-9_-]{20,256}$/.test(v) && /[A-Za-z]/.test(v) && /[0-9]/.test(v)){
  safeUrl.searchParams.set(key,v);clickPresent=true;
 }
}
const safeHashes=new Set(['','book','cars','done','trips','help','privacy','install','hoi-dap','gia-tuyen','diem-don-tra','tinh-gio-don','chon-xe','chinh-sach','hoi-dap-tuyen','main-content','home']);
if(safeHashes.has(entry.hash.slice(1)))safeUrl.hash=entry.hash;
// Fail closed if unknown query/hash information could not be removed before loading SDK.
if(safeUrl.href!==entry.href){
 try{history.replaceState(history.state,'',safeUrl.pathname+safeUrl.search+safeUrl.hash);}
 catch{return;}
}
window.__htAnalyticsInitialized=true;
let touch=null;
const now=Date.now(), channelCodes=new Set(entries.map(r=>r[4]));
try{
 const old=JSON.parse(sessionStorage.getItem(cacheKey)||'null');
 if(old && channelCodes.has(old.channel) && Number.isFinite(old.at) && old.at<=now && now-old.at<ttl)touch={channel:old.channel,at:old.at};
 else sessionStorage.removeItem(cacheKey);
 // PR20 predecessor's storage is not retained by V6.2.
 sessionStorage.removeItem('ht-source-v1');
}catch{}
if(row||clickPresent){
 // An exact campaign tuple takes precedence. Opaque click tokens are not
 // authoritative proof of channel; they are left to the Google tag itself.
 touch=row?{channel:row[4],at:now}:null;
 try{if(touch)sessionStorage.setItem(cacheKey,JSON.stringify(touch));else sessionStorage.removeItem(cacheKey);}catch{}
}
window.htGetBookingAttribution=()=>{
 if(!touch)return 'unknown';
 if(Date.now()<touch.at||Date.now()-touch.at>=ttl){touch=null;try{sessionStorage.removeItem(cacheKey);}catch{}return 'unknown';}
 return touch.channel;
};
const referrers=new Set(['hatungxehopdong.com','www.google.com','google.com','www.google.com.vn','google.com.vn','maps.google.com','facebook.com','www.facebook.com','m.facebook.com','l.facebook.com','lm.facebook.com','tiktok.com','www.tiktok.com','zalo.me','chat.zalo.me','wa.me','whatsapp.com','www.whatsapp.com','api.whatsapp.com','web.whatsapp.com']);
const pageReferrer=(()=>{try{const r=new URL(document.referrer);return ['https:','http:'].includes(r.protocol)&&referrers.has(r.hostname)&&!r.username&&!r.password?r.origin:'';}catch{return '';}})();
// HTML is rendered only at known canonical public paths. This URL never contains query or hash.
const pageLocation=location.origin+location.pathname;
const context={page_location:pageLocation,page_referrer:pageReferrer,page_title:document.title};
const campaign=row?{campaign_source:row[0],campaign_medium:row[1],campaign_name:row[2],campaign_content:row[3],...(term?{campaign_term:term}:{})}:{};
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments);}
gtag('js',new Date());
const settings={send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,...context};
const debugSettings=debugMode?{debug_mode:true}:{};
// Let the GA4 config command produce the one page view; do not also send it manually.
gtag('config',GA,{...settings,...campaign,...debugSettings,send_page_view:true});
gtag('config',AW,{...settings});
const allowed=['click_to_call','click_to_zalo','click_to_whatsapp','booking_click','booking_form_open','booking_request_saved','generate_lead'];
// One standard GA4 page view per HTML document; no synthetic manual page view.
// Enhanced Measurement history-based page views are disabled in the stream.
const recentIntent=new Map();
const intentNames=new Set(['click_to_call','click_to_zalo','click_to_whatsapp','booking_click']);
window.htTrack=(name,params={})=>{
 if(!allowed.includes(name))return;
 if(name==='generate_lead'&&params.eligible!==true)return;
 // A diagnostic session must never record an attempted test as a lead or
 // successful saved booking, even if a caller supplies a success-like event.
 if(debugMode&&(name==='booking_request_saved'||name==='generate_lead'))return;
 if(intentNames.has(name)){
  const now=Date.now(),prior=recentIntent.get(name);
  if(prior!==undefined&&now>=prior&&now-prior<800)return;
  recentIntent.set(name,now);
 }
 const safe=params.currency==='VND'?{currency:'VND'}:{};
 // Do not send quoted fare or claimed revenue as conversion value.
 gtag('event',name,{...safe,...context,...debugSettings,ht_channel:window.htGetBookingAttribution(),send_to:GA});
};
document.addEventListener('click',e=>{
 const a=e.target.closest('a'),href=a?.getAttribute('href')||'';
 if(href.startsWith('tel:'))window.htTrack('click_to_call');
 else if(href){
  try{
   const u=new URL(href,location.origin);
   if(u.protocol==='https:'&&['zalo.me','chat.zalo.me'].includes(u.hostname))window.htTrack('click_to_zalo');
   else if(u.protocol==='https:'&&['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname))window.htTrack('click_to_whatsapp');
  }catch{}
 }
 if(href.includes('#book')||e.target.closest('[data-route],[data-act="see"],[data-act="home-book"],[data-car]'))window.htTrack('booking_click');
});
// One loader only; config/events queued before loading, after safe URL rewrite.
if(typeof document.createElement==='function'&&document.head){
 const script=document.createElement('script');
 script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+GA;
 script.referrerPolicy='no-referrer';
 document.head.append(script);
}
})();
