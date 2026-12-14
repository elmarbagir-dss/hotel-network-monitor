// Run with node --test tests.mjs. Tests use the same pure functions as the local page.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page = readFileSync(new URL('./index.html',import.meta.url),'utf8');
const code=page.split('<script id="engine">')[1].split('</script>')[0];
const {mergePeriods,duration,summarize,combine,makeEvent,fromCSV,toCSV}=
  Function(code+'\nreturn {mergePeriods,duration,summarize,combine,makeEvent,fromCSV,toCSV}')();
const now = new Date(2026,2,4,12).getTime();
const journal='device,start,end\r\nWi-Fi,2026-03-04T09:00,2026-03-04T09:30\r\nPrinter 1,2026-03-04T09:15,\r\n';
test('merge nested, adjacent and unordered periods without mutating input',()=>{
  const a=[[5,12],[1,4],[2,3],[4,7],[17,19]];
  assert.deepEqual(mergePeriods(a),[[1,12],[17,19]]);
  assert.equal(duration(a),13);
  assert.deepEqual(a[0],[5,12]);
});
test('overlap across devices counts once in the total',()=>{
  const summary=summarize(fromCSV(journal,now),now-24*3600000,now);
  assert.equal(summary.active,1);
  assert.equal(summary.groups.size,2);
  assert.equal(summary.down,180*60000);
  assert.equal(duration(summary.groups.get('Wi-Fi').periods),30*60000);
});
test('clip intervals at the reporting boundary',()=>{
  const report=summarize([{device:'A',start:1,end:5},{device:'B',start:3,end:null}],5,9);
  assert.equal(report.down,4);
  assert.equal(report.visible.length,1);
  assert.equal(summarize([],0,10).down,0);
});
test('CSV round trip in multiple alphabets',()=>{
  const records=fromCSV(journal.replace('Printer 1','Mətbəx 1').replace('Wi-Fi','Принтер'),now);
  assert.deepEqual(fromCSV(toCSV(records),now),records);
  assert.deepEqual(fromCSV(toCSV(records).replaceAll(',',';'),now),records);
});
test('ignore identical records, allow a repeated import to close an event',()=>{
  const a=fromCSV(journal,now);
  assert.deepEqual(combine(a,a),a);
  const updated=combine(a,[{...a[1],end:now}]);
  assert.equal(updated.length,2);
  assert.equal(updated[1].end,now);
  assert.deepEqual(combine(updated,a),updated);
});
test('reject duplicate open events and conflicting end times',()=>{
  const a=fromCSV(journal,now);
  assert.throws(()=>combine(a,[{...a[1],start:now}]),/duplicate/);
  assert.throws(()=>combine(a,[{...a[0],end:now}]),/conflict/);
});
test('invalid dates, inverted ranges and spreadsheet formula names fail',()=>{
  for(const name of ['=1+1','@cmd','-cmd','<script>','+1','   '])
    assert.throws(()=>makeEvent(name,'2026-03-04T09:01','',now),/badName/);
  for(const stamp of ['2026-02-30T09:00','2026-03-04T12:05','03-04-2026',''])
    assert.throws(()=>makeEvent('AP',stamp,'',now));
  assert.throws(()=>makeEvent('AP','2026-03-04T09:01','2026-03-04T09:00',now),/badRange/);
});
test('a malformed CSV row reports its line',()=>{
  assert.throws(()=>fromCSV(journal+'AP,bad,\n',now),err=>err.row===4);
  assert.throws(()=>fromCSV('unknown header\n',now),/badHeader/);
});
