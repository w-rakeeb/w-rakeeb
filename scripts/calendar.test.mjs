import test from 'node:test';
import assert from 'node:assert/strict';
import {calendar,iso} from './calendar.mjs';

function fixture(year,n,fn=()=>0) {
  return Array.from({length:n},(_,i)=>({date:iso(new Date(Date.UTC(year,0,i+1))),contributionCount:fn(i)}));
}
test('Partial year leaves future cells empty and preserves column sums',()=>{
  const data=calendar(2026,'2026-01-04',fixture(2026,4,i=>i+1));
  assert.deepEqual(data.weeks.slice(0,2).map(w=>w.sum),[6,4]);
  assert.equal(data.total,10);
  assert.equal(data.active,4);
  assert.equal(data.weeks[0].days[0].row,4);
  assert.equal(data.weeks[1].days[1].n,null);
});
test('Leap year starting on Saturday includes both partial weeks',()=>{
  const data=calendar(2028,'2028-12-31',fixture(2028,366,()=>2));
  assert.equal(data.weeks.length,54);
  assert.equal(data.total,732);
  assert.equal(data.active,366);
  assert.equal(data.weeks.at(-1).days[0].date,'2028-12-31');
});
test('A quiet January still renders, incomplete results do not',()=>{
  const data=calendar(2027,'2027-01-01',fixture(2027,1));
  assert.equal(data.total,0);
  assert.throws(()=>calendar(2027,'2027-01-02',fixture(2027,1)));
});
import {publicDays} from './public-days.mjs';

test('Public calendar joins counts by cell ID, including zero and singular',()=>{
 const html='<h2 id="js-contribution-activity-description"> 1 contribution in 2027</h2>'+
 '<td id="b" data-date="2027-01-02"></td><td data-date="2027-01-01" id="a"></td>'+
 '<tool-tip for="a">No contributions on January 1st.</tool-tip>'+
 '<tool-tip for="b">1 contribution on January 2nd.</tool-tip>';
 const result=publicDays(html);
 const stats=calendar(2027,'2027-01-02',result.days);
 assert.equal(stats.total,result.totalContributions);
 assert.equal(stats.active,1);
 assert.equal(stats.weeks[0].days[1].n,1);
 assert.throws(()=>publicDays('<html>unavailable</html>'));
});

import {readFileSync} from 'node:fs';
const md=readFileSync('README.md','utf8');
const rows=md.match(/<div>.*?<\/div>/g);
const pictures=md.match(/<picture>.*?<\/picture>/g);
test('The five rows fill the README with at most two links per row',()=>{
  assert.deepEqual(rows.map(row=>row.match(/<img /g).length),[1,2,1,1,2]);
  assert.equal(md.match(/<a href=/g).length,7);
  for(const row of rows){
    const widths=[...row.matchAll(/<img width="([.\d]+)%"/g)];
    assert.equal(widths.reduce((sum,item)=>sum+Number(item[1]),0),100);
  }
});
test('Every desktop and phone asset is present with readable alternative text',()=>{
  const all=new Set();
  for(const pic of pictures){
    assert.ok(/alt="[^"]+"/.test(pic));
    for(const [,id] of pic.matchAll(/\/readme\/([\w-]+)\.svg\?v=[a-f0-9]+/g)){
      const svg=readFileSync('assets/readme/'+id+'.svg','utf8');
      assert.ok(svg.startsWith('<svg') && !/NaN|undefined|Infinity|<script|<foreignObject/.test(svg),id);
      all.add(id);
    }
  }
  assert.equal(all.size,20);
});
test('Reduced-motion sources take priority over the regular phone and desktop art',()=>{
  for(const id of ['hello','pulse','dual','calendar']){
    const pic=pictures.find(p=>p.includes('/'+id+'.svg?'));
    const ids=[...pic.matchAll(/\/readme\/([\w-]+)\.svg/g)].map(m=>m[1]);
    assert.deepEqual(ids,id==='calendar'?[id+'-still',id]:[id+'-phone-still',id+'-phone',id+'-still',id]);
    for(const name of ids){
      const svg=readFileSync('assets/readme/'+name+'.svg','utf8');
      assert.equal(/@keyframes|animation:|<animate/.test(svg),!name.endsWith('-still'),name);
    }
  }
});
test('NectarLink points to the filtered upstream history and the release points to its tag',()=>{
  assert.ok(md.includes('href="https://github.com/thtbee/nectarlink/commits/main/?author=w-rakeeb"'));
  assert.ok(/href="https:\/\/github.com\/w-rakeeb\/[^/]+\/releases\/tag\/[^"]+"/.test(md));
});
