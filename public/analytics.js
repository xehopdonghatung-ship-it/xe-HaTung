// Never send booking fields, arbitrary query strings, hashes, phone numbers or order IDs.
// Keep only Google-issued click identifiers needed for Ads attribution; no ad personalization.
(() => {
if (location.hostname !== 'hatungxehopdong.com') return;
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
function attributionLocation() {
  const current = new URL(location.href || (location.origin + location.pathname + (location.search || '')));
  const safe = new URL(current.origin + current.pathname);
  for (const key of ['gclid','gbraid','wbraid']) {
    const values = current.searchParams.getAll(key);
    if (values.length === 1 && /^[A-Za-z0-9_-]{1,256}$/.test(values[0])) safe.searchParams.set(key, values[0]);
  }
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
  gtag('event',name,{...safe,page_location:attributionLocation(),page_referrer:safeReferrer(),page_title:document.title});
};
// Deduplicate API replay of the same successful booking within a browser session.
// The ID stays in the browser; it is never included in Google event parameters.
const trackedLeads = new Set();
window.htTrackBookingLead = ({id, delivery, test} = {}) => {
  if (delivery !== 'sent' || test !== false || typeof id !== 'string' || !id) return;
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
