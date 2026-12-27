/** Read-only reconciler. Accepts minimized exports, never personal details or writes.
 * d1: [{id,test,delivery,status,source}]; sheet: [{id,test,status,source}].
 * Only compares exact IDs. Unknown/unmatched rows require manual review.
 */
const testRow = x => x.test === true || x.test === 1 || x.test === '1';
const approved = new Set(['confirmed','completed']);
const sourceCodes = new Set(['maps_phan_rang','maps_cam_lam','facebook_organic','facebook_airport','tiktok_organic','zalo','whatsapp','offline_qr','google_ads','meta_ads','unknown']);
const safeSource = x => sourceCodes.has(x) ? x : 'unknown';
export function reconcileOrders(d1,sheet){
  const unique = list => {
    const index = new Map(), duplicate = new Set(), tests = [], missing = [];
    for(const x of list){
      if(testRow(x)){tests.push(x);continue}
      if(typeof x.id!=='string'||!x.id.trim()){missing.push(x);continue}
      if(index.has(x.id))duplicate.add(x.id);
      else index.set(x.id,x);
    }
    return {index,duplicate,tests,missing};
  };
  const a=unique(d1),b=unique(sheet);
  const result={testRows:{d1:a.tests.length,sheet:b.tests.length},missingIds:{d1:a.missing.length,sheet:b.missing.length},duplicateIds:{d1:[...a.duplicate],sheet:[...b.duplicate]},d1Only:[],sheetOnly:[],matched:[],statusMismatch:[],sourceMismatch:[],confirmedOrCompleted:0};
  for(const [id,x] of a.index){
    if(a.duplicate.has(id)||b.duplicate.has(id))continue;
    const y=b.index.get(id);
    if(!y){result.d1Only.push(id);continue}
    result.matched.push(id);
    if(x.status!==y.status)result.statusMismatch.push(id);
    if(safeSource(x.source)!==safeSource(y.source))result.sourceMismatch.push(id);
    if(x.delivery==='sent'&&x.status===y.status&&approved.has(x.status))result.confirmedOrCompleted++;
  }
  for(const id of b.index.keys())if(!a.index.has(id)&&!b.duplicate.has(id))result.sheetOnly.push(id);
  return result;
}
