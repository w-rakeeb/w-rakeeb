import {latestReleases,releasePreview} from './releases.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {languageCounts} from './data-panels.mjs';
import {calendar,iso,profileDay} from './calendar.mjs';

function fixture(year,n,fn=()=>0) {
  return Array.from({length:n},(_,i)=>({date:iso(new Date(Date.UTC(year,0,i+1))),contributionCount:fn(i)}));
}
test('A commit after local midnight counts even while the runner is on the previous UTC day',()=>{
  const before=profileDay(new Date('2026-12-26T17:59:59Z'));
  const after=profileDay(new Date('2026-12-26T18:00:00Z'));
  assert.equal(before,'2026-12-26');
  assert.equal(after,'2026-12-27');
  const days=fixture(2026,361,i=>i===360?1:0);
  assert.equal(calendar(2026,before,days).total,0);
  assert.equal(calendar(2026,after,days).total,1);
  assert.equal(profileDay(new Date('2026-12-31T18:00:00Z')),'2027-01-01');
});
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
test('The layout fills every row and groups six projects into two rows',()=>{
  assert.deepEqual(rows.map(row=>row.match(/<img /g).length),[1,3,3,1,1,3,2]);
  assert.equal(md.match(/<a href=/g).length,14);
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
  assert.equal(all.size,54);
});
test('Reduced-motion sources take priority over the regular phone and desktop art',()=>{
  for(const id of ['hello','pulse','dual','lock','notch','tf','mic','nectar','calendar','languages','latest','release-2','release-3','repos']){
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

test('The streak spans week boundaries, stops at zero and ignores future dates',()=>{
  const counts=[0,0,1,3,2,1,0,4,1,0,2];
  const data=calendar(2026,'2026-01-11',fixture(2026,counts.length,i=>counts[i]));
  assert.equal(data.longest,4);
  assert.equal(data.active,7);
  assert.equal(calendar(2026,'2026-01-01',fixture(2026,1)).longest,0);
});
test('Each classified project counts once, even when multiple languages share a rank',()=>{
  const project=name=>({primaryLanguage:name?{name}:null});
  const counts=languageCounts(['Java','C#','Rust','C#','Java',null].map(project));
  assert.deepEqual(counts.map(l=>[l.name,l.count]),[['C#',2],['Java',2],['Rust',1]]);
  const groups=languageCounts(['A','B','C','D','E','F','G'].map(project));
  assert.equal(groups.length,5);
  assert.equal(groups.at(-1).name,'Other');
  assert.equal(groups.at(-1).count,3);
});
test('The intro keeps the name and site, and all six projects have direct links',()=>{
  assert.equal(pictures[0].match(/alt="([^"]+)"/)[1],'Ra Kib · wrakeeb.my.id');
  const projects=rows.slice(1,3).map(row=>[...row.matchAll(/href="https:\/\/github.com\/w-rakeeb\/([^"]+)"/g)].map(m=>m[1]));
  assert.deepEqual(projects,[['PulseMute','dual-steam','click-lock'],['notch-android','tf-track','mic-control-android']]);
});

test('All six project previews loop in place, with an unchanged still layout',()=>{
  const keys=['pulse','dual','lock','notch','tf','mic'];
  const effects=new Set();
  for(const [i,key] of keys.entries()){
    const width=i%3===1?340:330;
    for(const [suffix,height] of [['',152],['-phone',212]]){
      const name=key+suffix;
      const read=postfix=>readFileSync('assets/readme/'+name+postfix+'.svg','utf8').replaceAll('\r\n','\n');
      const animated=read(''),still=read('-still');
      assert.ok(animated.includes(`viewBox="0 0 ${width} ${height}"`),name);
      const css=animated.match(/<style>@media\(prefers-reduced-motion:no-preference\)[\s\S]*?<\/style>\r?\n/)?.[0];
      assert.ok(css?.includes('infinite'),name);
      effects.add(css);
      assert.ok(animated.replace(css,'')===still,name+' must have the same drawing without motion');
    }
  }
  assert.equal(effects.size,keys.length);
});

test('Demo timings inherit CSS unless a group sets its own delay',async()=>{
  const {motion}=await import('./ui.mjs');
  assert.doesNotMatch(motion('client',''),/animation-delay/);
  assert.doesNotMatch(motion('foreground','',null,'opacity="0"'),/animation-delay/);
  assert.match(motion('bar','',-1.5),/animation-delay:-1.5s/);
  assert.match(motion('bar','',0),/animation-delay:0s/);
});

test('NectarLink keeps its row dimensions and only shows the original title and commit label',()=>{
  const label=pictures[7].match(/alt="NectarLink · (My commits|\d+ commits?)"/)?.[1];
  assert.ok(label);
  for(const [suffix,height] of [['',122],['-phone',160]]){
    const read=postfix=>readFileSync('assets/readme/nectar'+suffix+postfix+'.svg','utf8');
    const animated=read(''),still=read('-still');
    assert.ok(animated.includes(`viewBox="0 0 1000 ${height}"`));
    const labels=[...animated.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
    assert.deepEqual(labels,suffix?[label]:[label,label]);
    const css=animated.match(/<style>@media\(prefers-reduced-motion:no-preference\)[\s\S]*?<\/style>\r?\n/)?.[0];
    assert.ok(css?.includes('infinite'));
    assert.ok(animated.replace(css,'')===still,'Reduced motion preserves both devices and the connected state');
  }
});

test('Release selection follows publication time, skipping drafts and prereleases',()=>{
  const fixture=(name,day,options={})=>({name,latestRelease:{publishedAt:'2026-12-'+day+'T12:00:00Z',...options}});
  const old=fixture('notch-android',10), next=fixture('dual-steam',11);
  const skipped=[fixture('dev',14,{isDraft:true}),fixture('beta',15,{isPrerelease:true}),
    {name:'empty',latestRelease:null},fixture('pending',16,{publishedAt:null})];
  assert.equal(latestReleases([...skipped,old])[0],old);
  assert.equal(latestReleases([next,...skipped,old])[0],next);
  assert.throws(()=>latestReleases(skipped),/Incomplete release history/);
});

test('Release mockups match every existing app and support new repositories',()=>{
  const repos=['PulseMute','brightness-control','StickyN','vencord-auto-repair','dual-discord',
    'Codex-Discord-Rich-Presence','dual-steam','wrakeeb-launcher','dual-spotify','mic-control-android',
    'running-services','call-scheduler-android','tf-track','notch-android','click-lock'];
  const art=repos.map(name=>releasePreview(name).art);
  assert.equal(new Set(art).size,repos.length);
  assert.ok(art.every(svg=>!svg.includes('undefined')&&svg.includes('class="install"')));
  assert.equal(releasePreview('NOTCH-ANDROID').name,'Notch');
  const unknown=releasePreview('new-app');
  assert.equal(unknown.name,'new-app');
  assert.ok(unknown.art.includes('class="install"'));
  assert.ok(unknown.art!==releasePreview('another-app').art);
});

test('The release list and folder use the same three projects in publication order',()=>{
  const links=[...rows[5].matchAll(/w-rakeeb\/([^/]+)\/releases\/tag\/([^"]+)/g)];
  assert.equal(new Set(links.map(m=>m[1])).size,links.length);
  const tiles=[];
  for(const [i,[,repo,tag]] of links.entries()){
    const {art,tile}=releasePreview(repo);
    tiles.push(tile);
    const slug=['latest','release-2','release-3'][i];
    const pic=pictures.find(p=>p.includes('/'+slug+'.svg?'));
    assert.ok(pic.includes(decodeURIComponent(tag).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')));
    for(const [suffix,height] of [['',220],['-phone',307]]){
      const svg=readFileSync('assets/readme/'+slug+suffix+'.svg','utf8').replaceAll('\r\n','\n');
      assert.ok(svg.includes(' '+height+'" role="img"'));
      assert.ok(svg.includes(art));
    }
  }
  const count=pictures.at(-1).match(/Browse all (\d+) public repos/)[1];
  assert.ok(pictures.at(-1).includes('width="44%"'));
  for(const [suffix,height] of [['',136],['-phone',218]]){
    const read=postfix=>readFileSync('assets/readme/repos'+suffix+postfix+'.svg','utf8').replaceAll('\r\n','\n');
    const animated=read(''),still=read('-still');
    assert.ok(animated.includes(`viewBox="0 0 440 ${height}"`));
    assert.ok(still.includes('>'+count+' public</text>'));
    for(const tile of tiles)assert.ok(still.includes(tile));
    assert.ok(animated.includes('openFolder'));
    assert.ok(animated.replace(/<style>@media\(prefers-reduced-motion:no-preference\)[\s\S]*?<\/style>\n/,'')===still);
  }
});

test('Publication dates replace the oldest card without repeating projects',()=>{
  const repos=['one','two','three','four'].map((name,i)=>({name,latestRelease:{publishedAt:'2026-01-0'+(i+1)}}));
  assert.deepEqual(latestReleases(repos).map(p=>p.name),['four','three','two']);
  repos[0].latestRelease.publishedAt='2026-03-12';
  assert.deepEqual(latestReleases(repos).map(p=>p.name),['one','four','three']);
});

test('The pixel W keeps both strokes around the center of the header',()=>{
  for(const suffix of ['','-phone']){
    const drawing=readFileSync('assets/readme/hello'+suffix+'-still.svg','utf8');
    for(const x of [0,120,240]){
      assert.ok(drawing.includes('<rect x="'+x+'" y="0" width="8.1"'),suffix+' stroke at '+x);
    }
  }
});

import {downloads,isAppFile} from './downloads.mjs';
import {timeline} from './data-panels.mjs';

test('Only app packages count toward the download figures',()=>{
  for(const file of ['Notch.apk','Dual-Steam-Windows.zip','wRaKeeb.ExE','app-x64.msi','app-portable.7z']){
    assert.equal(isAppFile(file),true,file);
  }
  for(const file of ['StickyN-update.json','StickyN-update.sig','SHA256SUMS.txt','LICENSES.txt',
    'Historical-source-snapshot-0.1.1.zip','Launcher-Demo-1.0.0.zip','app-symbols.zip','debug.apk','README.md']){
    assert.equal(isAppFile(file),false,file);
  }
});
test('Per-release and all-time counts handle empty packages, drafts and repeated versions',()=>{
  const release=(tagName,downloadCount,overrides={})=>({tagName,publishedAt:'2026-12-01',
    releaseAssets:{totalCount:2,nodes:[{name:'tool.exe',downloadCount},{name:'tool-update.json',downloadCount:990}]},...overrides});
  const app=(name,nodes)=>({name,latestRelease:{tagName:'v2'},releases:{totalCount:nodes.length,nodes}});
  const a=app('A',[release('v2',4),release('v1',11),release('v3',5,{isDraft:true})]);
  const b=app('B',[release('v2',0),release('v1',6)]);
  const empty=app('C',[release('v2',0,{releaseAssets:{totalCount:0,nodes:[]}})]);
  const result=downloads([b,a,empty,{...a,isFork:true},{...b,isPrivate:true},{...a,isArchived:true}]);
  assert.equal(result.total,21);
  assert.deepEqual(result.byProject.map(p=>[p.name,p.latest,p.count]),[['A',4,15],['B',0,6],['C',null,0]]);
  assert.throws(()=>downloads([app('D',[release('v2',-1)])]),/Invalid download/);
  assert.throws(()=>downloads([app('D',[release('v2',1,{releaseAssets:{totalCount:1,nodes:[]}})])]),/Incomplete assets/);
  assert.throws(()=>downloads([{...a,releases:{nodes:[],totalCount:3}}]),/Incomplete releases/);
});
test('The calendar plots real weeks, highlights thresholds once and omits unelapsed weeks',()=>{
  const chart=calendar(2026,'2026-01-06',fixture(2026,6,i=>[20,79,1,80,60,0][i]));
  const result=timeline(chart.weeks);
  assert.deepEqual(result.values,[100,140]);
  assert.deepEqual([...result.milestones],['2026-01-03','2026-01-05']);
  const quiet=timeline(calendar(2026,'2026-01-01',fixture(2026,1)).weeks);
  assert.deepEqual(quiet.values,[0]);
  assert.equal(quiet.milestones.size,0);
});
test('Animated and still variants preserve the approved canvases for the W, device demos and chart',()=>{
  for(const [id,width,height,stage] of [['hello',1000,180,'--dx:'],['hello-phone',1000,224,'--dy:'],
    ['nectar',1000,122,'class="received2"'],['nectar-phone',1000,160,'class="audio"'],['calendar',1000,414,'class="trend"']]){
    const read=suffix=>readFileSync('assets/readme/'+id+suffix+'.svg','utf8').replaceAll('\r\n','\n');
    const animated=read(''),still=read('-still');
    assert.ok(animated.includes('viewBox="0 0 '+width+' '+height+'"'),id);
    assert.ok(animated.includes(stage),id);
    assert.ok(animated.replace(/<style>@media\(prefers-reduced-motion:no-preference\)[\s\S]*?<\/style>\n/,'')===still,id);
  }
});

test('Every header pixel reaches a unique position in the R and returns to the original W',()=>{
  for(const id of ['hello','hello-phone']){
    const svg=readFileSync('assets/readme/'+id+'.svg','utf8');
    assert.match(svg,/@keyframes initials/);
    assert.doesNotMatch(svg,/--mic:|--pad:|class="(?:meter|buttons|vu)"/);
    const from=new Set(),to=new Set();
    const moves=svg.matchAll(/<g class="pixel" style="--dx:(-?\d+)px;--dy:(-?\d+)px;[^"]+"><rect x="(\d+)" y="(\d+)"/g);
    for(const [,dx,dy,x,y] of moves){
      from.add(x+','+y);
      to.add((Number(x)+Number(dx))+','+(Number(y)+Number(dy)));
    }
    assert.equal(from.size,180);
    assert.equal(to.size,180);
    for(let row=0;row<15;row++)assert.ok(to.has('40,'+row*10));
    assert.ok(to.has('210,140')&&!to.has('120,40')&&to.has('120,80'));
  }
});

test('Multi Codex keeps its workspace switch animation on either repository name',()=>{
  const app=releasePreview('Multi-Codex');
  assert.equal(app.name,'Multi Codex');
  assert.equal(app.art,releasePreview('Workspace-Switcher').art);
  assert.match(app.art,/mcQuota/);
  assert.match(app.art,/mcActive/);
  assert.ok(app.art.includes(app.tile));
});
