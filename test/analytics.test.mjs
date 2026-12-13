import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const code=readFileSync(new URL('../public/analytics.js',import.meta.url),'utf8');
function context(hostname){
  const c={window:{},location:{hostname,origin:'https://'+hostname,pathname:'/'},document:{title:'Hà Tùng',referrer:'https://www.facebook.com/?private=ignored',addEventListener(){}},URL};
  runInNewContext(code,c);return c;
}
test('Preview analytics stay off and booking details cannot enter production events',()=>{
  for(const host of ['localhost','127.0.0.1','xe-hatung.xehopdonghatung.workers.dev']){
    const c=context(host);assert.equal(c.window.htTrack,undefined);assert.equal(c.window.dataLayer,undefined);
  }
  const c=context('hatungxehopdong.com');
  c.window.htTrack('generate_lead',{currency:'VND',value:500000,phone:'0900000000',name:'Private',note:'Private address',page_location:'https://bad.test/'});
  const event=c.window.dataLayer.at(-1);
  assert.equal(event[1],'generate_lead');
  assert.equal(event[2].currency,'VND');assert.equal(event[2].value,500000);
  assert.equal(event[2].page_location,'https://hatungxehopdong.com/');
  assert.equal(event[2].page_referrer,'https://www.facebook.com');
  assert.equal(event[2].phone,undefined);assert.equal(event[2].name,undefined);assert.equal(event[2].note,undefined);
});
