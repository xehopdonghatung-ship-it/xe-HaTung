import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { home, prices } from '../src/ui.js';
import { contentPages } from '../src/pages.js';
import { routePages } from '../src/route-seo.js';
import { farePage } from '../src/fare-table.js';
test('Every airport route has crawlable links, a reverse route, truthful pricing and a service identity',()=>{
 for(const [from,to,path] of routePages){
  assert.ok(home.includes(`href="${path}"`));
  assert.ok(prices.includes(`href="${path}"`));
  const page=contentPages.find(p=>p.path===path);
  const reverse=routePages.find(r=>r[0]===to&&r[1]===from);
  assert.ok(page.body.includes(`href="${reverse[2]}"`));
  assert.ok(page.body.includes('Giá tham khảo'));
  assert.deepEqual(page.service,{name:`Xe ${from} đi ${to}`,from,to});
  assert.ok(page.body.includes('srcset='));
 }
 assert.ok(farePage('Ninh Chữ').includes('/xe-ninh-chu-san-bay-cam-ranh'));
 assert.ok(contentPages.find(p=>p.path==='/gioi-thieu').body.includes('0522 037 037'));
});
test('Responsive hero preserves dimensions and QR loads on demand for guests but stays available to admin',()=>{
 assert.ok(home.includes('srcset='));
 assert.ok(home.includes('width="1152" height="658"'));
 const build=readFileSync('build.mjs','utf8');
 assert.ok(build.includes('admin ? \'<script defer src="/qr.js"></script>\' : ""'));
 assert.ok(readFileSync('src/client.js','utf8').includes('await loadQrLibrary()'));
 assert.ok(readFileSync('src/sw.js','utf8').includes('!p.startsWith("/img/")'));
});
test('Homepage keeps the compact widget with inline editable locations and modal booking entry',()=>{
 assert.ok(!home.includes('class="trip box home-booking"'));
 assert.equal((home.match(/data-home-place=/g)||[]).length,2);
 assert.ok(home.includes('list="home-places"'));
 assert.ok(home.includes('data-act="home-book"'));
 assert.ok(!home.includes('id="order"'));
 assert.ok(!home.includes('data-act="pickup"'));
 assert.ok(!home.includes('data-act="drop"'));
 const client=readFileSync('src/client.js','utf8');
 assert.ok(client.includes('el.dataset.edited = "true"; trip[k] = el.value;'));
 assert.ok(client.includes('!el.dataset.edited && el.value === el.defaultValue')); 
 assert.ok(client.includes('if (act === "home-book")'));
});
test('All six route stories use real local photos with credits and retain the correct fare actions',()=>{
 for(const [from,to,path] of routePages){
  const page=contentPages.find(p=>p.path===path);
  assert.ok(page.body.includes('class="wrap route-editorial"'));
  assert.equal((page.body.match(/<h1>/g)||[]).length,1);
  assert.ok(page.body.includes('creativecommons.org/licenses/by-sa/4.0/'));
  for(const match of page.body.matchAll(/src="(\/img\/[^\"]+)"/g)) assert.ok(readFileSync('public'+match[1]).length>0);
  assert.ok(page.body.includes('loading="eager"'));
  assert.ok(page.body.includes('loading="lazy"'));
  assert.ok(page.body.includes('class="route-booking"'));
 }
 assert.ok(home.includes('class="home-fares"'));
 assert.ok(home.includes('class="journey-grid"'));
 assert.ok(home.includes('class="site-footer"'));
});

test("Admin order summary treats customer-entered route names as plain text",()=>{
 const admin=readFileSync("src/admin.js","utf8");
 assert.ok(admin.includes("${txt(x.pickup)} → ${txt(x.drop)}<small>"));
 assert.ok(!admin.includes("${x.pickup} → ${x.drop}<small>"));
});
