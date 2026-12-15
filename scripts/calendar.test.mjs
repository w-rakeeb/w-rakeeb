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
test('The rendered README links every panel and supplies still versions for all motion',()=>{
 const md=readFileSync('README.md','utf8');
 const images=[...md.matchAll(/<img width="[^"]+" src="[^"]+\/ui\/([\w-]+)\.svg\?v=[a-f0-9]+" alt="[^"]+">/g)];
 assert.equal(images.length,21);
 assert.equal(md.match(/<a href=/g).length,images.length);
 let motionCount=0;
 for(const [,name] of images){
   const svg=readFileSync('assets/ui/'+name+'.svg','utf8');
   assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|<foreignObject/);
   if(svg.includes('@keyframes')){
    motionCount++;
    assert.ok(md.includes('/'+name+'-still.svg?v='));
    const still=readFileSync('assets/ui/'+name+'-still.svg','utf8');
    assert.doesNotMatch(still,/@keyframes|animation:|<animate/);
   }
 }
 assert.equal(motionCount,11);
});
