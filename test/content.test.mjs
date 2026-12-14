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
test('Homepage offers the complete booking form directly without the old price-only step',()=>{
 const booking=home.slice(home.indexOf('class="trip box home-booking"'),home.indexOf('<div class="wrap below">'));
 for(const name of ['pickup','drop','tripType','name','phone','car','date','time','returnDate','returnTime']) assert.ok(booking.includes(`name="${name}"`),name);
 assert.ok(booking.includes('data-act="booking-swap"'));
 assert.ok(booking.includes('Gửi yêu cầu đặt xe'));
 assert.ok(!booking.includes('data-act="see"'));
 assert.equal((home.match(/id="order"/g)||[]).length,1);
 assert.ok(booking.includes('class="booking-return" hidden'));
});
