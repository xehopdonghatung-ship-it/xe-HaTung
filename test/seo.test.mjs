import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
test('Public pages have unique metadata, canonical, schema, sitemap and slash redirects', async () => {
  execFileSync(process.execPath, ['build.mjs']);
  const files=JSON.parse(readFileSync('dist/assets.json'));
  const body=p=>Buffer.from(files[p][1],'base64').toString();
  const sitemap=body('/sitemap.xml');
  const titles=new Set();
  const worker=(await import('../dist/worker.mjs')).default;
  for(const path of ['/', '/bang-gia','/bao-mat','/dieu-khoan','/dich-vu']){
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
  assert.ok(!sitemap.includes('quan-tri'));
  assert.ok(body('/robots.txt').includes('Sitemap: https://hatungxehopdong.com/sitemap.xml'));
  assert.equal((await worker.fetch(new Request('https://hatungxehopdong.com/missing'),{})).status,404);
});
