import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcileOrders} from '../reconcile-orders.mjs';
const row=(id,status='new',source='maps_phan_rang',test=0)=>({id,status,source,test,delivery:'sent'});
test('test rows excluded, unmatched and duplicate IDs quarantined; only reconciled confirmed real orders counted',()=>{
 const d1=[row('A','completed'),row('B'),row('C'),row('C'),row('D','confirmed'),row('E','confirmed'),row('F','confirmed','meta_ads'),row('T','confirmed','unknown',1),row('')];
 const sheet=[row('A','completed'),row('D','new'),row('E','confirmed'),row('F','confirmed','google_ads'),row('G'),row('G'),row('H'),row('T','confirmed','unknown',true)];
 const r=reconcileOrders(d1,sheet);
 assert.deepEqual(r.testRows,{d1:1,sheet:1});assert.deepEqual(r.missingIds,{d1:1,sheet:0});
 assert.deepEqual(r.duplicateIds,{d1:['C'],sheet:['G']});assert.deepEqual(r.d1Only,['B']);
 assert.deepEqual(r.sheetOnly,['H']);assert.deepEqual(r.statusMismatch,['D']);assert.deepEqual(r.sourceMismatch,['F']);assert.equal(r.confirmedOrCompleted,3);
});
test('failed delivery and missing status excluded from confirmed count',()=>{
 assert.equal(reconcileOrders([{...row('A','completed'),delivery:'failed'},row('B')],[row('A','completed'),row('B')]).confirmedOrCompleted,0);
});
