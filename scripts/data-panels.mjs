import {folder,folderCSS} from './folder.mjs';
import {releaseCSS} from './releases.mjs';
import {panel,frame,text,rect,dot,motion,arrow,bySize,paper,muted,at,icon,bg,link,repeat} from './ui.mjs';

const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export function activity({weeks,total,active,year,longest}){
  const step=920/weeks.length, left=42;
  const label=total.toLocaleString('en-US')+(total===1?' contribution':' contributions');
  const colors=['#292e35','#733b38','#af4c45','#e16659','#ff9784'];
  let body=frame(1000,390)+
    bySize(text(42,61,label,31,paper,600)+text(958,59,year,24,muted,500,'end'),
           text(40,64,label,46,paper,600)+text(960,63,year,41,muted,500,'end'));
  for(const [i,w] of weeks.entries()){
    const x=+(left+step*i).toFixed(2);
    let lit='';
    for(const {date,n,row} of w.days){
      if(date.endsWith('-01')){
        const m=Number(date.slice(5,7))-1;
        body+=bySize(text(x,246,month[m],20,muted),m%2?'':text(x,254,month[m],38,muted));
      }
      if(n===null)continue;
      const y=94+row*16;
      body+=rect(x,y,13.6,13.6,2.5,colors[n>=12?4:n>=6?3:n>=3?2:n?1:0]);
      if(n)lit+=rect(x,y,13.6,13.6,2.5,'#ffded6');
    }
    if(lit)body+=motion('scan',lit,(-9+i*.135).toFixed(2),'opacity="0"');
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
  const alt=year+' · '+label+' across '+active+' active days. Longest streak '+streak+'. '+span+' · '+recent+' contributions.';
  return panel('calendar',1000,414,alt,at(0,24,1,body),
    '@keyframes scan{0%,10%,100%{opacity:0}5%{opacity:.59}}.scan{animation:scan 10s ease-in-out infinite}');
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

function branch(colors){
  const track=`<path d="M5 21H185M31 21C51 21 47 5 65 5H93C115 5 108 21 132 21" stroke="#536070" fill="none" stroke-width="3" stroke-linecap="round"/>`;
  const nodes=[[18,21],[79,5],[150,21]];
  return track+nodes.map(([x,y],i)=>dot(x,y,8,bg)+dot(x,y,5.8,colors[2-i]||muted)).join('');
}

function releaseCard(project,i,apps,width){
  const {name,art}=apps[i],tag=project.latestRelease.tagName;
  const left=i===0,right=i===apps.length-1;
  const short={'Codex Discord Rich Presence':'Codex RPC','Vencord Auto Repair':'Vencord',
    'Wrakeeb Launcher':'Launcher','Brightness Control':'Brightness','Running Services':'Services',
    'Call Scheduler':'Scheduler'};
  const label=estimate(name)>7.4&&Object.hasOwn(short,name)?short[name]:name;
  const version=tag.replace(/^desktop-(?=v?\d)/,'').replace(/-stable$/,'');
  function copy(x,y,cap,size,space,anchor){
    const line=(s,dy,k,color,weight)=>{
      const min=Math.floor(k*.8);
      const fontSize=Math.min(k,Math.max(min,Math.floor(cap/estimate(s))));
      const visible=estimate(s)*fontSize<=cap?s:fit(s,cap/min-1);
      return text(x,y+dy,visible,fontSize,color,weight,anchor);
    };
    return line(label,0,size,paper,600)+line(version,space,size*.84,muted,500);
  }
  const graph=branch(apps.map(a=>a.color));
  function heading(mobile){
    const title=left?text(mobile?25:42,mobile?46:56,'Latest releases',mobile?39:30,paper,600):'';
    return title+(right?at(width-221,mobile?18:29,1,graph):'');
  }
  const offset=left?40:20;
  const big=heading(false)+at(offset,90,.87,art)+copy(offset+133,119,152,26,37,'start');
  const small=heading(true)+at(width/2-53,62,.79,art)+copy(width/2,157,277,34,31,'middle');
  const phone=heading(true)+at(width/2-86,72,1.28,art)+copy(width/2,221,282,43,44,'middle');
  const content=strip(width,202,left,right)+bySize(big,small);
  const css=releaseCSS+`
    .stage1,.stage2,.install{animation-delay:-${[0,5.3,2.6][i]}s}`;
  const asset=panel(['latest','release-2','release-3'][i],width,220,
    'Latest releases · '+name+' '+tag,at(0,18,1,content),css,{
      height:307,art:at(0,18,1,strip(width,289,left,right)+phone)
    });
  return asset;
}

export function releaseLinks(projects,apps,root){
  const widths=[[1000],[500,500],[330,340,330]][projects.length-1];
  return projects.map((project,i)=>{
    const tag=encodeURIComponent(project.latestRelease.tagName);
    return link(releaseCard(project,i,apps,widths[i]),root+'/'+project.name+'/releases/tag/'+tag,widths[i]/10);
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
