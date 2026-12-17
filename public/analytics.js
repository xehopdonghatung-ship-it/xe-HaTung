// Never send booking fields, query strings, hashes, phone numbers or order IDs.
(() => {
if (location.hostname !== 'hatungxehopdong.com') return;
window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-D088MCH80Y', {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false});
window.htTrack = (name, params={}) => {
  if (!['page_view','click_to_call','booking_click','generate_lead'].includes(name)) return;
  const safe = {};
  if (params.currency === 'VND') safe.currency = 'VND';
  if (Number.isFinite(params.value) && params.value >= 0) safe.value = params.value;
  gtag('event',name,{...safe,page_location:location.origin+location.pathname,page_referrer:document.referrer ? new URL(document.referrer).origin : '',page_title:document.title});
};
window.htTrack('page_view');
document.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a?.getAttribute('href')?.startsWith('tel:')) window.htTrack('click_to_call');
  if(a?.getAttribute('href')?.includes('#book') || e.target.closest('[data-route],[data-act="see"],[data-act="home-book"],[data-car]')) window.htTrack('booking_click');
});

})();
