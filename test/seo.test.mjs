import test from 'node:test';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contentPages } from '../src/pages.js';
import { fares, quoteMoney } from '../src/common.js';
import { execFileSync } from 'node:child_process';
test('Public pages have unique metadata, canonical, schema, sitemap and slash redirects', async () => {
  execFileSync(process.execPath, ['build.mjs']);
  const files=JSON.parse(readFileSync('dist/assets.json'));
  const body=p=>Buffer.from(files[p][1],'base64').toString();
  const sitemap=body('/sitemap.xml');
  const titles=new Set();
  const worker=(await import('../dist/worker.mjs')).default;
  for(const path of ['/', '/bang-gia', ...contentPages.map(p=>p.path)]){
    const html=body(path);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
    const title=html.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title)); titles.add(title);
    assert.ok(html.includes(`rel="canonical" href="https://hatungxehopdong.com${path}"`));
    assert.ok(sitemap.includes(`<loc>https://hatungxehopdong.com${path}</loc>`));
    const schema=JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.ok(schema['@graph'].some(x=>x['@type']==='WebPage'));
    assert.ok(!html.includes('"price":'));
    const response=await worker.fetch(new Request('https://hatungxehopdong.com'+path),{});
    assert.equal(response.status,200);
    if(path!=='/') assert.equal((await worker.fetch(new Request('https://hatungxehopdong.com'+path+'/'),{})).status,308);
  }
  for (const url of ['http://hatungxehopdong.com/bang-gia', 'https://www.hatungxehopdong.com/bang-gia', 'https://xe-hatung.xehopdonghatung.workers.dev/bang-gia']) {
    const r=await worker.fetch(new Request(url),{});
    assert.equal(r.status,308); assert.equal(r.headers.get('location'),'https://hatungxehopdong.com/bang-gia');
  }
  const legacy=await worker.fetch(new Request('https://hatungxehopdong.com/bang-gia.html?utm_source=facebook'),{});
  assert.equal(legacy.headers.get('location'),'https://hatungxehopdong.com/bang-gia?utm_source=facebook');
  const api=await worker.fetch(new Request('https://hatungxehopdong.com/api/book'),{});
  assert.equal(api.status,405); assert.equal(api.headers.get('location'),null);
  for(const route of contentPages.filter(x=>x.path.startsWith('/xe-'))){
    assert.match(body(route.path),/data-route="\d+"/);
  }
  for(const [from,to,path,reverse] of [
    ['Sân bay Cam Ranh','Phan Rang','/xe-san-bay-cam-ranh-phan-rang','/xe-phan-rang-san-bay-cam-ranh'],
    ['Phan Rang','Sân bay Cam Ranh','/xe-phan-rang-san-bay-cam-ranh','/xe-san-bay-cam-ranh-phan-rang']
  ]){
    const fare=fares.find(r=>r[0]===from&&r[1]===to);
    const html=body(path);
    const intro=html.match(/<h1>[^<]+<\/h1><p>(.*?)<\/p>/)[1];
    assert.ok(intro.includes(quoteMoney(fare[2])));
    assert.ok(intro.includes(quoteMoney(fare[3])));
    assert.match(intro,/tham khảo một chiều/);
    assert.ok(html.includes('href="'+reverse+'"'));
    assert.ok(html.includes('data-route="'+fares.indexOf(fare)+'"'));
    assert.ok(html.includes('/img/xe-thuc-te-960-86b3e98d.webp'));
    assert.ok(files['/img/xe-thuc-te-960-86b3e98d.webp']);
    assert.ok(files['/img/xe-thuc-te-480-4796c0a6.webp']);
  }
  assert.ok(body('/').includes('sameAs'));
  assert.ok(!sitemap.includes('quan-tri'));
  assert.ok(body('/robots.txt').includes('Sitemap: https://hatungxehopdong.com/sitemap.xml'));
  const missing = await worker.fetch(new Request('https://hatungxehopdong.com/missing'),{});
  assert.equal(missing.status,404);
  assert.equal(missing.headers.get('x-robots-tag'),'noindex, follow');
  assert.equal(missing.headers.get('cache-control'),'no-store');
  assert.match(await missing.text(),/Không tìm thấy trang/);
  assert.match(body('/'),/id="hoi-dap"/);
  const faq = await worker.fetch(new Request('https://hatungxehopdong.com/hoi-dap?utm_source=test'),{});
  assert.equal(faq.status,301);
  assert.equal(faq.headers.get('location'),'https://hatungxehopdong.com/?utm_source=test#hoi-dap');
  const favicon = await worker.fetch(new Request('https://hatungxehopdong.com/favicon.ico'),{});
  assert.equal(favicon.status,301);
  assert.equal(favicon.headers.get('location'),'https://hatungxehopdong.com/img/icon-192.png');
  const slash = await worker.fetch(new Request('https://hatungxehopdong.com/bang-gia/?utm_source=test'),{});
  assert.equal(slash.headers.get('location'),'https://hatungxehopdong.com/bang-gia?utm_source=test');
  const head = await worker.fetch(new Request('https://hatungxehopdong.com/missing',{method:'HEAD'}),{});
  assert.equal(head.status,404);
  assert.equal(await head.text(),'');
});

test('Homepage booking CTA records exactly one event and strips personal data', () => {
  const listeners = {};
  const window = {};
  runInNewContext(readFileSync('public/analytics.js', 'utf8'), {
    window,
    location: {hostname:'hatungxehopdong.com',origin:'https://hatungxehopdong.com',pathname:'/',search:'?phone=private',hash:'#private'},
    document: {title:'Hà Tùng',referrer:'https://example.org/private?secret=1',addEventListener:(event,fn)=>{listeners[event]=fn;}},
    URL
  });
  assert.match(readFileSync('src/ui.js','utf8'), /data-act="home-book"/);
  listeners.click({target:{closest:selector=>selector.includes('[data-act="home-book"]')?{}:null}});
  const clicks=window.dataLayer.filter(x=>x[0]==='event' && x[1]==='booking_click');
  assert.equal(clicks.length,1);
  window.htTrack('generate_lead',{currency:'VND',value:500000,phone:'private',name:'private'});
  const lead=window.dataLayer.find(x=>x[0]==='event' && x[1]==='generate_lead')[2];
  assert.equal(lead.value,500000);
  assert.equal(lead.page_location,'https://hatungxehopdong.com/');
  assert.equal(lead.page_referrer,'https://example.org');
  assert.ok(!JSON.stringify(lead).includes('private'));
});
