import {folder,folderCSS} from './folder.mjs';
import {releaseCSS,workspaceCSS} from './releases.mjs';
import {panel,frame,text,rect,dot,motion,arrow,bySize,paper,muted,at,icon,bg,link,repeat} from './ui.mjs';

const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

// One point per completed or current week. The trace and heatmap share
// a playhead. Highlight each day that crosses a hundred contributions.
export function timeline(weeks){
  let total=0;
  const milestones=new Set();
  const values=[];
  for(const week of weeks){
    if(!week.days.some(d=>d.n!==null))break;
    values.push(week.sum);
    for(const {date,n} of week.days){
      const before=Math.floor(total/100);
      total+=n||0;
      if(Math.floor(total/100)>before)milestones.add(date);
    }
  }
  return {milestones,values};
}

function spark(values){
  const max=Math.max(1,...values);
  const points=values.map((n,i)=>[+(430*i/Math.max(1,values.length-1)).toFixed(2),+(39-36*n/max).toFixed(2)]);
  const path=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('');
  if(!points.length)throw Error('Missing public weeks');
  const peak=points[values.indexOf(Math.max(...values))];
  const trace='<path d="'+path+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.4" ';
  const graph=trace+'stroke="#994c47"/>'+trace+'stroke="#ff8c7c" clip-path="url(#sweep)"/>';
  const cursor=points.map(([x,y],i)=>Math.round(i/Math.max(1,points.length-1)*75*100)/100+'%{transform:translate('+x+'px,'+y+'px)}').join('');
  const end=points.at(-1);
  return {drawing:'<defs><clipPath id="sweep"><rect class="window" width="432" height="50" y="-4"/></clipPath></defs>'+
    graph+at(peak[0],peak[1],1,motion('peak','<circle r="6" fill="none" stroke="#ffb59b" stroke-width="1.7"/>',null,'opacity="0"'))+dot(peak[0],peak[1],4.7,'#ffb59b')+motion('runner',dot(0,0,5,'#ffe0ce'),null,'opacity="0"'),
    css:'@keyframes follow{'+cursor+'100%{transform:translate('+end[0]+'px,'+end[1]+'px)}}'};
}

export function activity({weeks,total,active,year,longest}){
  const step=920/weeks.length, left=42;
  const label=total.toLocaleString('en-US')+(total===1?' contribution':' contributions');
  const colors=['#292e35','#733b38','#af4c45','#e16659','#ff9784'];
  const {values,milestones}=timeline(weeks);
  const graph=spark(values);
  let body=frame(1000,390)+
    bySize(text(42,61,label,31,paper,600)+text(958,59,year,24,muted,500,'end'),
           text(40,64,label,46,paper,600)+text(960,63,year,41,muted,500,'end'));
  // Retain a real gap between the numeric label and the line at phone widths.
  const compactStart=label.length>17?511:466;
  body+='<style>@media(max-width:570px){.trend{transform:translate('+compactStart+'px,24px) scaleX('+((840-compactStart)/430).toFixed(3)+')}}</style>'+
    '<g class="trend" transform="translate(410 24)">'+graph.drawing+'</g>';
  for(const [i,w] of weeks.entries()){
    const x=+(left+step*i).toFixed(2);
    let lit='',highlights='';
    for(const {date,n,row} of w.days){
      if(date.endsWith('-01')){
        const m=Number(date.slice(5,7))-1;
        body+=bySize(text(x,246,month[m],20,muted),m%2?'':text(x,254,month[m],38,muted));
      }
      if(n===null)continue;
      const y=94+row*16;
      body+=rect(x,y,13.6,13.6,2.5,colors[n>=12?4:n>=6?3:n>=3?2:n?1:0]);
      lit+=rect(x,y,13.6,13.6,2.5,n?'#ffd8ca':'#434c59');
      if(milestones.has(date)){
        highlights+=rect(x-1.1,y-1.1,15.8,15.8,3.2,'#ffb693')+rect(x+3.5,y+3.5,6.6,6.6,1.4,'#823f3d');
      }
    }
    const delay=+(i*12/Math.max(1,values.length-1)).toFixed(3);
    if(lit)body+=motion('scan',lit,delay,'opacity="0"');
    if(highlights)body+=motion('milestone',highlights,delay,'opacity="0"');
  }
  const days=weeks.flatMap(w=>w.days).filter(d=>d.n!==null).slice(-30);
  const recent=days.reduce((sum,d)=>sum+d.n,0);
  const span=days.length===1?'Today':'Last '+days.length+' days';
  const streak=longest+(longest===1?' day':' days');
  const summary=[[recent,span],[active,'Active days'],[streak,'Longest streak']];
  for(const [i,[n,caption]] of summary.entries()){
    const x=[42,373,705][i];
    body+=bySize(text(x,313,n,31,paper,600)+text(x,353,caption,21,muted),
                 text(x,320,n,47,paper,600)+text(x,366,caption,38,muted));
  }
  const alt=year+' · '+label+' across '+active+' active days. Longest streak '+streak+'. '+span+' · '+recent+' contributions. Weekly peak '+Math.max(...values)+'.';
  return panel('calendar',1000,414,alt,at(0,24,1,body),
    graph.css+[
      '@keyframes peak{0%,47%,100%{opacity:0;transform:scale(.9)}7%{opacity:.72}45%{opacity:0;transform:scale(2.25)}}.peak{animation:peak 4s ease-out infinite}',
      '@keyframes scan{0%,5%,100%{opacity:0}1%{opacity:.76}}',
      '@keyframes milestone{0%,10%,100%{opacity:0}1%,6%{opacity:1}}',
      '.scan{animation:scan 16s ease-out infinite}.milestone{animation:milestone 16s ease-in-out infinite}',
      '@keyframes draw{0%{transform:scaleX(0)}75%,95%{transform:scaleX(1)}100%{transform:scaleX(0)}}',
      '.window{animation:draw 16s linear infinite}',
      '@keyframes showPoint{0%,80%,100%{opacity:0}2%,75%{opacity:1}}',
      '.runner{animation:follow 16s linear infinite,showPoint 16s linear infinite}'
    ].join(''));

}

// Bound variable-length tags and language names before they reach the next column.
function advance(c){
  if(/[ .ilI1|]/.test(c))return .33;
  if(/[MW@%]/.test(c))return .96;
  if(/[A-Z]/.test(c))return .7;
  return /[ -~]/.test(c) ? .58 : 1;
}
const estimate=s=>Array.from(s).reduce((n,c)=>n+advance(c),0);
function fit(s,ems){
  let units=0, prefix='';
  for(const c of s){
    const width=advance(c);
    if(units+width>ems)return prefix+'…';
    units+=width;
    prefix+=c;
  }
  return prefix;
}
// Three independent links form one continuous release strip. Keep the background
// round only at the two outside ends and use the same gutter as the other rows.
function strip(w,h,left,right){
  return frame(w,h)+(!left?rect(0,0,18,h,0,bg):'')+(!right?rect(w-18,0,18,h,0,bg):'');
}

function downloadsIcon(x,y,k){
  return at(x,y,k,'<path d="M10 1v11m-4-4 4 4 4-4M2 13v3q0 2 2 2h12q2 0 2-2v-3" stroke="#b7bec8" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>');
}

function releaseCard(project,i,apps,width,packages){
  const {name,art}=apps[i],tag=project.latestRelease.tagName;
  const left=i===0,right=i===apps.length-1;
  const short={'Codex Discord Rich Presence':'Codex RPC','Vencord Auto Repair':'Vencord',
    'Wrakeeb Launcher':'Launcher','Brightness Control':'Brightness','Running Services':'Services',
    'Call Scheduler':'Scheduler'};
  const label=estimate(name)>7.4&&Object.hasOwn(short,name)?short[name]:name;
  const version=tag.replace(/^desktop-(?=v?\d)/,'').replace(/-stable$/,'');
  const count=packages.byProject.find(r=>r.name===project.name).latest;
  const fmt=n=>n.toLocaleString('en-US');
  const quantity=count===null?'':count>=10000?(count/1000).toFixed(1)+'k':fmt(count);
  function copy(x,y,cap,size,space,anchor){
    const line=(s,dy,k,color,weight)=>{
      const min=Math.floor(k*.8);
      const fontSize=Math.min(k,Math.max(min,Math.floor(cap/estimate(s))));
      const visible=estimate(s)*fontSize<=cap?s:fit(s,cap/min-1);
      return text(x,y+dy,visible,fontSize,color,weight,anchor);
    };
    const heading=line(label,0,size,paper,600);
    if(!quantity)return heading+line(version,space,size*.84,muted,500);
    const measure=s=>Array.from(s).reduce((n,c)=>n+(c==='.'?.25:.57),0);
    const digits=measure(quantity),gap=1.84;
    const fs=Math.min(size*.84,cap/(measure(version)+gap+digits));
    if(fs<size*.63)return heading+line(version,space,size*.84,muted,500);
    const start=anchor==='middle'?x-(measure(version)+gap+digits)*fs/2:x;
    const glyphX=start+fs*(measure(version)+.58);
    return heading+text(start,y+space,version,fs,muted,500)+
      downloadsIcon(glyphX,y+space-.77*fs,fs/22)+
      text(glyphX+1.09*fs,y+space,quantity,fs,muted,500);
  }
  const aggregate=fmt(packages.total)+' total download'+(packages.total===1?'':'s');
  function heading(mobile){
    const title=left?text(mobile?25:42,mobile?46:56,'Latest releases',mobile?39:30,paper,600):'';
    const metric=right?text(width-(mobile?25:42),mobile?46:55,'All apps · '+aggregate.replace(' total',''),
      Math.min(mobile?32:23,Math.floor(312/estimate('All apps · '+aggregate.replace(' total','')))),muted,500,'end'):'';
    return title+metric;
  }
  const offset=left?40:20;
  const big=heading(false)+at(offset,90,.87,art)+copy(offset+133,119,152,26,37,'start');
  const small=heading(true)+at(width/2-53,62,.79,art)+copy(width/2,157,277,34,31,'middle');
  const phone=heading(true)+at(width/2-86,72,1.28,art)+copy(width/2,221,282,43,44,'middle');
  const content=strip(width,202,left,right)+bySize(big,small);
  const css=releaseCSS+(name==='Multi Codex'?workspaceCSS:'')+`
    .stage1,.stage2,.install{animation-delay:-${[0,5.3,2.6][i]}s}`;
  const asset=panel(['latest','release-2','release-3'][i],width,220,
    'Latest releases · '+name+' '+tag+(count===null?'':' · '+fmt(count)+(count===1?' download':' downloads'))+(right?' · '+aggregate+' across all apps':''),at(0,18,1,content),css,{
      height:307,art:at(0,18,1,strip(width,289,left,right)+phone)
    });
  return asset;
}

export function releaseLinks(projects,apps,root,packages){
  const widths=[[1000],[500,500],[330,340,330]][projects.length-1];
  return projects.map((project,i)=>{
    const tag=encodeURIComponent(project.latestRelease.tagName);
    return link(releaseCard(project,i,apps,widths[i],packages),root+'/'+project.name+'/releases/tag/'+tag,widths[i]/10);
  });
}

// One vote per non-fork project with a detected primary language.
export function languageCounts(repos){
  const groups=new Map();
  for(const {primaryLanguage:l} of repos){
    if(!l?.name)continue;
    if(!groups.has(l.name))groups.set(l.name,{name:l.name,count:0,color:l.color});
    groups.get(l.name).count++;
  }
  const entries=[...groups.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'en'));
  if(entries.length<=5)return entries;
  const count=entries.slice(4).reduce((sum,l)=>sum+l.count,0);
  return [...entries.slice(0,4),{name:'Other',color:'#89929c',count}];
}

function tint(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))return '#9aa5b4';
  const rgb=hex.slice(1).match(/../g).map(n=>parseInt(n,16));
  const mix=Math.min(.45,Math.max(.1,(160-Math.max(...rgb))/150));
  return 'rgb('+rgb.map(c=>Math.round(c+(255-c)*mix)).join(',')+')';
}

export function languages(repos){
  const entries=languageCounts(repos);
  const total=entries.reduce((sum,l)=>sum+l.count,0);
  if(!total)throw Error('Missing primary language data');
  const count=total+(total===1?' repo':' repos');
  const colors=entries.map(l=>tint(l.color));
  // One segment for each source repo, in the same order as the legend.
  const step=473/total;
  let index=0;
  const meter=entries.map(({count},i)=>repeat(count,()=>{
    const n=index++;
    return motion('segment',rect(n*step,0,step*.87,10,2.5,colors[i]),-n/10);
  })).join('');
  const notes=entries.map(l=>l.name+' ('+l.count+')').join(', ');
  function legend(mode){
    const size=[19,26,34][mode], r=[5,6,8][mode];
    const xs=[[40,130,239,332,434],[35,193,368,35,193],[35,199,370,35,199]][mode];
    const ys=[[96,96],[72,105],[128,175]][mode];
    const codes={PowerShell:'PS',TypeScript:'TS',JavaScript:'JS',Python:'Py',Kotlin:'Kt',Rust:'Rust'};
    return entries.map(({name,count},i)=>{
      const label=fit(codes[name]||name,4.2)+' ('+count+')';
      const x=xs[i],y=ys[i<3?0:1];
      return dot(x,y-size*.34,r,colors[i])+text(x+r*2.3,y,label,size,paper,500);
    }).join('');
  }
  const heading=(x,y,size,s)=>text(x,y,s,size,paper,600)+text(549-x,y,count,size*.88,muted,500,'end');
  const large=heading(38,36,24,'Primary languages')+at(38,52,1,meter)+legend(0);
  const compact=heading(31,35,30,'Languages')+legend(1);
  const phone=heading(32,51,40,'Languages')+at(35,74,1,meter)+legend(2);
  return panel('languages',560,136,'Primary languages in '+count+' · '+notes,
    at(0,18,1,frame(549,118)+bySize(large,compact)),
    `@keyframes meter{0%,9%,100%{opacity:1}4%{opacity:.62}}
    .segment{animation:meter 8s ease-in-out infinite}`,{
      height:218,art:at(0,18,1,frame(549,200)+phone)
    });
}

export function browse(count,apps){
  const label=count+' public',art=folder(apps.map(a=>a.tile));
  const body=bySize(text(40,43,label,21,muted)+text(40,86,'All repos',27,paper,600)+icon('arrow-right',356,44,30),
    text(32,43,label,33,muted)+text(32,91,'All repos',39,paper,600)+icon('arrow-right',355,39,38));
  return panel('repos',440,136,'Browse all '+count+' public repos',
    at(11,18,1,frame(429,118)+body+at(212,11,.95,art)),folderCSS,{
      height:218,
      art:at(11,18,1,frame(429,200)+text(32,74,label,41,muted)+
        text(32,149,'All repos',47,paper,600)+at(228,49,.88,art)+icon('arrow-right',342,111,46))
    });
}
