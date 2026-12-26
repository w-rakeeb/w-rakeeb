import {panel,frame,text,rect,dot,motion,arrow,bySize,paper,muted,at,bg,icon} from './ui.mjs';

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

const names={
 'call-scheduler-android':'Call Scheduler','dual-spotify':'Dual Spotify','dual-discord':'Dual Discord','dual-steam':'Dual Steam',
 'running-services':'Running Services','mic-control-android':'Mic Control','wrakeeb-launcher':'Wrakeeb Launcher',
 'brightness-control':'Brightness Control','vencord-auto-repair':'Vencord Auto Repair',
 'Codex-Discord-Rich-Presence':'Codex Discord Rich Presence','click-lock':'Click Lock','tf-track':'TF Track','notch-android':'Notch'
};
// Bound variable-length tags and language names before they reach the next column.
function fit(s,ems){
  let units=0, prefix='';
  for(const c of s){
    const advance = /[ .ilI1|]/.test(c) ? 0.33 : /[MW@%]/.test(c) ? 0.96 : /[a-z0-9]/.test(c) ? 0.58 : /[ -~]/.test(c) ? 0.73 : 1;
    if(units+advance>ems)return prefix+'…';
    units+=advance;
    prefix+=c;
  }
  return prefix;
}
export function latest({name,latestRelease:r}){
  const label=(names[name]||name)+' '+r.tagName;
  const surface=rect(0,0,549,118,16,bg);
  const body=bySize(text(42,43,'Latest release',21,muted)+text(42,86,fit(label,14.6),27,paper,600)+arrow(481,44,28),
    text(33,43,'Latest release',33,muted)+text(33,91,fit(label,10),39,paper,600)+arrow(477,39,37));
  return panel('latest',560,136,'Latest release · '+label,at(0,18,1,surface+body),'',{
    height:218,
    art:at(0,18,1,frame(549,200)+text(36,74,'Latest release',41,muted)+arrow(470,37,45)+
      text(36,149,fit(label,9),47,paper,600))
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
  const label=total+(total===1?' repo':' repos');
  const header=bySize(text(42,60,'Primary languages',30,paper,600)+text(958,58,label,23,muted,500,'end'),
                      text(42,63,'Primary languages',44,paper,600)+text(958,62,label,40,muted,500,'end'));
  let bars='',desktop='',compact='',x=42;
  const weights=entries.map(l=>Math.max(9,Math.min(14,l.name.length+5)));
  const sum=weights.reduce((a,b)=>a+b,0);
  let left=42;
  for(const [i,l] of entries.entries()){
    const color=tint(l.color);
    const width=920*l.count/total;
    bars+=rect(x,95,Math.max(1,width-4),15,4,color);
    x+=width;
    desktop+=dot(left+7,156,6.5,color)+text(left+24,164,fit(l.name,6.6)+' ('+l.count+')',21,paper,500);
    left+=916*weights[i]/sum;
    const cx=[42,321,642,42,321][i],cy=i<3?176:243;
    compact+=dot(cx+11,cy-12,10,color)+text(cx+35,cy,fit(l.name,i===4?10:6.4)+' ('+l.count+')',37,paper,500);
  }
  const alt='Primary languages in '+label+' · '+entries.map(l=>l.name+' ('+l.count+')').join(', ');
  const banner=frame(1000,202);
  const bar=bars+motion('bar',rect(42,95,916,15,4,paper),0,'opacity="0"');
  const reveal='@keyframes reveal{0%,100%{opacity:0}40%{opacity:.16}}.bar{animation:reveal 1.7s ease-in-out both}';
  const narrow=entries.map((l,i)=>{
    const short=({PowerShell:'PS',TypeScript:'TS',JavaScript:'JS'})[l.name]||fit(l.name,3.1);
    const x=42+920*i/entries.length;
    return dot(x+8,156,8,tint(l.color))+text(x+25,168,short+' ('+l.count+')',33,paper,500);
  }).join('');
  return panel('languages',1000,220,alt,at(0,18,1,banner+header+bar+bySize(desktop,narrow)),reveal,{
    height:307,
    art:at(0,18,1,frame(1000,289)+header+bar+compact)
  });
}

export function browse(count){
  const label=count+' public';
  const surface=frame(429,118);
  const body=bySize(text(40,43,label,21,muted)+text(40,86,'All repos',27,paper,600)+icon('arrow-right',356,44,30),
    text(32,43,label,33,muted)+text(32,91,'All repos',39,paper,600)+icon('arrow-right',355,39,38));
  return panel('repos',440,136,'Browse all '+count+' public repos',at(11,18,1,surface+body),'',{
    height:218,
    art:at(11,18,1,frame(429,200)+text(32,74,label,41,muted)+
      text(32,149,'All repos',47,paper,600)+icon('arrow-right',342,111,46))
  });
}
