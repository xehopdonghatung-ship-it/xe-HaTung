// Never send booking fields, arbitrary query strings, hashes, phone numbers or order IDs.
// Keep only Google-issued click identifiers needed for Ads attribution; no ad personalization.
(() => {
if (location.hostname !== 'hatungxehopdong.com') return;
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
// Strict campaign vocabulary: no arbitrary campaign strings, query values or PII.
// Keep attribution in the current tab for at most 30 minutes; never persist it in localStorage.
const entries = [
  ['google','organic','ecosystem_30d','maps_phan_rang','maps_phan_rang'],
  ['google','organic','ecosystem_30d','maps_cam_lam','maps_cam_lam'],
  ['facebook','social','ecosystem_30d','facebook_page','facebook_organic'],
  ['facebook','social','ecosystem_30d','facebook_airport','facebook_airport'],
  ['tiktok','social','ecosystem_30d','tiktok_bio','tiktok_organic'],
  ['zalo','social','ecosystem_30d','zalo','zalo'],
  ['whatsapp','social','ecosystem_30d','whatsapp','whatsapp'],
  ['offline','qr','ecosystem_30d','qr_website','offline_qr'],
  ['google','cpc','ecosystem_30d','google_ads','google_ads'],
  ['facebook','cpc','ecosystem_30d','meta_v4','meta_ads'],
];
const keys = ['utm_source','utm_medium','utm_campaign','utm_content'];
const clickKeys = ['gclid','gbraid','wbraid'];
const entry = new URL(location.href || (location.origin + location.pathname + (location.search || '')));
const exactValue = (params,key) => {
  const vals = params.getAll(key);
  return vals.length===1 ? vals[0] : '';
};
const utm = entries.find(row=>keys.every((key,i)=>exactValue(entry.searchParams,key)===row[i]));
const clicks = Object.fromEntries(clickKeys.flatMap(key=>{
  const v=exactValue(entry.searchParams,key);
  return /^[A-Za-z0-9_-]{1,256}$/.test(v) && !/^\d+$/.test(v) ? [[key,v]] : [];
}));
const currentTags = Object.fromEntries(utm ? keys.map((key,i)=>[key,utm[i]]) : []);
const tagged = !!utm || Object.keys(clicks).length>0;
const key = 'ht-source-v1';
let touch = null;
try {
  const cached = JSON.parse(sessionStorage.getItem(key)||'null');
  if (cached && Number.isFinite(cached.at) && Date.now() >= cached.at && Date.now()-cached.at < 30*60*1000) {
    const row=entries.find(r=>r[4]===cached.channel && keys.every((k,i)=>cached.tags?.[k]===r[i]));
    const cleanClicks=Object.fromEntries(clickKeys.flatMap(k=>typeof cached.clicks?.[k]==='string' && /^[A-Za-z0-9_-]{1,256}$/.test(cached.clicks[k]) && !/^\d+$/.test(cached.clicks[k]) ? [[k,cached.clicks[k]]] : []));
    if (Object.keys(cleanClicks).length) touch={at:cached.at,channel:'google_ads',tags:row?Object.fromEntries(keys.map((k,i)=>[k,row[i]])):{},clicks:cleanClicks};
    else if(row) touch={at:cached.at,channel:row[4],tags:Object.fromEntries(keys.map((k,i)=>[k,row[i]])),clicks:{}};
  }
} catch {}
if (tagged) {
  // Google click identifiers take precedence over conflicting manually supplied UTMs.
  const hasClick=Object.keys(clicks).length>0;
  touch={at:Date.now(),channel:hasClick?'google_ads':utm[4],tags:hasClick && utm?.[4]!=='google_ads'?{}:currentTags,clicks};
  try { sessionStorage.setItem(key,JSON.stringify(touch)); } catch {}
}
window.htGetBookingAttribution = () => {
  // Only a finite channel code leaves the browser via the site's booking API.
  if (!touch || Date.now()-touch.at >= 30*60*1000 || Date.now()<touch.at) return 'unknown';
  return touch.channel;
};
function attributionLocation(forLead=false) {
  const current = new URL(location.href || (location.origin + location.pathname + (location.search || '')));
  const safe = new URL(current.origin + current.pathname);
  const active=forLead && window.htGetBookingAttribution()!=='unknown' ? touch : tagged ? touch : null;
  if(active) for(const [k,v] of Object.entries({...active.tags,...active.clicks})) safe.searchParams.set(k,v);
  return safe.href;
}
function safeReferrer() {
  try { return document.referrer ? new URL(document.referrer).origin : ''; }
  catch { return ''; }
}
gtag('js', new Date());
gtag('config', 'G-D088MCH80Y', {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false, page_location:attributionLocation(), page_referrer:safeReferrer()});
window.htTrack = (name, params={}) => {
  if (!['page_view','click_to_call','booking_click','generate_lead'].includes(name)) return;
  const safe = {};
  if (params.currency === 'VND') safe.currency = 'VND';
  if (Number.isFinite(params.value) && params.value >= 0) safe.value = params.value;
  gtag('event',name,{...safe,page_location:attributionLocation(name==='generate_lead'),page_referrer:safeReferrer(),page_title:document.title});
};
// Deduplicate API replay of the same successful booking within a browser session.
// The ID stays in the browser; it is never included in Google event parameters.
const trackedLeads = new Set();
window.htTrackBookingLead = ({id, delivery, test, conversionEligible} = {}) => {
  if (conversionEligible === false || delivery !== 'sent' || test !== false || typeof id !== 'string' || !id) return;
  const key = 'ht-lead-sent:' + id;
  if (trackedLeads.has(id)) return;
  try { if (sessionStorage.getItem(key) === '1') return; } catch {}
  trackedLeads.add(id);
  try { sessionStorage.setItem(key, '1'); } catch {}
  window.htTrack('generate_lead', {currency:'VND'});
};
window.htTrack('page_view');
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a?.getAttribute('href')?.startsWith('tel:')) window.htTrack('click_to_call');
  if(a?.getAttribute('href')?.includes('#book') || e.target.closest('[data-route],[data-act="see"],[data-act="home-book"],[data-car]')) window.htTrack('booking_click');
});
})();

