import {panel,frame,text,title,rect,dot,motion,arrow,icon,bySize,paper,muted,quiet,mark} from './ui.mjs';

const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const fmt=n=>n.toLocaleString('en-US');

export function activity({weeks,total,active,year,peak}){
  const best=Math.max(0,...weeks.map(w=>w.sum));
  const step=17.55, left=(1000-weeks.length*step)/2;
  let art=frame(1000,286);
  art+=bySize(
    text(29,50,fmt(total),36,paper,600)+text(28,80,'Contributions in '+year,20,muted),
    text(28,50,fmt(total),48,paper,600)+text(256,48,year,29,muted,500,'end')+text(28,86,'Contributions',32,muted));
  for(const [i,[n,label]] of [[active,'Active days'],[best,'Best week'],[peak,'Best day']].entries()){
    const x=[327,564,796][i];
    art+=bySize(text(x,50,fmt(n),32,paper,600)+text(x,80,label,20,muted),
      text(x,50,fmt(n),43,paper,600)+text(x,86,label,32,muted));
  }
  art+=arrow(944,28,23);
  const fills=['#293038','#663933','#a84d41','#dc6452','#ff9884'];
  let cells='',labels='',sweep='';
  for(const [i,w] of weeks.entries()){
    const x=+(left+i*step).toFixed(2);
    let lit='';
    const bar=w.sum?Math.max(3,Math.round(27*w.sum/best)):0;
    if(bar){
      cells+=rect(x,125-bar,14.6,bar,2,w.sum===best?'#ffb4a7':'#b56052');
      lit+=rect(x,125-bar,14.6,bar,2,'#ffb4a7');
    }
    for(const {date,n,row} of w.days){
      if(date.endsWith('-01')){
        const m=Number(date.slice(5,7))-1;
        labels+=bySize(text(x,269,month[m],19,muted),m%2?'':text(x,274,month[m],31,muted));
      }
      if(n===null)continue;
      const y=134+row*15.7;
      const color=fills[n>=12?4:n>=6?3:n>=3?2:n?1:0];
      cells+=rect(x,y,14.6,13.6,2.6,color);
      if(n)lit+=rect(x,y,14.6,13.6,2.6,'#ffe2d9');
    }
    if(lit)sweep+=motion('scan',lit,(-9+i*.14).toFixed(2),'opacity="0"');
  }
  return panel('year',1000,286,`${year} · ${total} contributions over ${active} active days. Busiest week: ${best}. Busiest day: ${peak}. Open the contribution calendar.`,art+cells+sweep+labels,`
    @keyframes scan{0%,12%,100%{opacity:0}5%{opacity:.58}}
    .scan{animation:scan 9.5s ease-in-out infinite}`);
}

export function codePanel(repos){
  const counts=new Map();
  for(const r of repos)if(r.primaryLanguage){
    const lang=r.primaryLanguage.name;
    counts.set(lang,(counts.get(lang)||0)+1);
  }
  let langs=[...counts].sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'en'));
  if(!langs.length)throw Error('No primary language data');
  const total=langs.reduce((n,[,m])=>n+m,0);
  if(langs.length>5)langs=[...langs.slice(0,4),['Other',langs.slice(4).reduce((n,[,m])=>n+m,0)]];
  // Keep each GitHub language hue and raise dark colors against the graphite surface.
  function languageColor(hex){
    if(!/^#[0-9a-f]{6}$/i.test(hex))return '#9aa5b4';
    const rgb=hex.slice(1).match(/../g).map(pair=>Number.parseInt(pair,16));
    const mix=Math.min(.44,Math.max(.08,(166-Math.max(...rgb))/145));
    return 'rgb('+rgb.map(k=>Math.round(k+(255-k)*mix)).join(',')+')';
  }
  let art=frame(1000,145)+bySize(title(28,42,'Languages',28)+
    text(206,42,`Primary language by project · ${total} public projects`,20,muted),
    title(28,45,'Languages',39)+text(902,43,total+' public projects',32,muted,500,'end'))+arrow(946,22,23);
  let x=29;
  const widths=langs.map(([l])=>Math.max(5,l.length)+5);
  const units=widths.reduce((a,b)=>a+b,0);
  let offset=29;
  for(const [i,[lang,count]] of langs.entries()){
    const color=languageColor(repos.find(r=>r.primaryLanguage?.name===lang)?.primaryLanguage?.color),width=942*count/total;
    art+=rect(x,66,Math.max(1,width-3),13,3,color);
    art+=motion('shine',rect(x,66,Math.max(1,width-3),13,3,paper),i*.2,'opacity="0"');
    x+=width;
    const label=lang.length>12?lang.slice(0,10)+'…':lang;
    const short=({PowerShell:'PS',TypeScript:'TS',JavaScript:'JS'})[lang]||label;
    art+=bySize(dot(offset+6,111,6,color)+text(offset+22,118,label+' · '+count,20,paper,500),
      dot(offset+6,110,7,color)+text(offset+23,120,short+' '+count,32,paper,500));
    offset+=942*widths[i]/units;
  }
  return panel('languages',1000,145,'Primary languages in original public projects · '+langs.map(([l,n])=>l+' '+n).join(', '),art,`
    @keyframes shine{0%,70%,100%{opacity:0}79%{opacity:.21}}
    .shine{animation:shine 13s ease-in-out infinite}`);
}

const brandKeys={
 'call-scheduler-android':'calls','dual-spotify':'spotify','dual-discord':'discord','dual-steam':'dual',
 'running-services':'services','mic-control-android':'mic','click-lock':'lock','tf-track':'tf',
 'Codex-Discord-Rich-Presence':'codex','notch-android':'notch',PulseMute:'pulse',StickyN:'note'
};
const names={
 'call-scheduler-android':'Call Scheduler','dual-spotify':'Dual Spotify','dual-discord':'Dual Discord','dual-steam':'Dual Steam',
 'running-services':'Running Services','mic-control-android':'Mic Control','wrakeeb-launcher':'Wrakeeb Launcher',
 'brightness-control':'Brightness Control','vencord-auto-repair':'Vencord Auto Repair',
 'Codex-Discord-Rich-Presence':'Codex Discord Rich Presence','click-lock':'Click Lock','tf-track':'TF Track','notch-android':'Notch'
};
const fit=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
export function releasePanel({name,latestRelease:r},i){
  const d=new Date(r.publishedAt);
  const date=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const tag=r.tagName,label=names[name]||name;
  const first=i===0, y=first?76:25, h=first?104:54;
  const brand=Object.hasOwn(brandKeys,name)?mark(brandKeys[name],26,y-14,29):icon('tag',28,y-11,22,quiet);
  const art=frame(1000,h)+
    (first?bySize(title(27,36,'Releases',28)+text(165,36,'Latest stable builds',20,muted),title(28,39,'Releases',37)):'')+
    bySize(brand+text(69,y+8,fit(label,30),21,paper,600)+
      text(505,y+7,fit(tag,23),20,muted)+text(883,y+7,date,20,muted,400,'end'),
      brand+text(69,y+11,fit(label,19),32,paper,600)+text(488,y+11,fit(tag,11),30,muted)+
      text(884,y+11,d.getUTCDate()+' '+month[d.getUTCMonth()],30,muted,400,'end'))+
    motion('arrow',arrow(943,y-10,23,muted),i*.5);
  return panel('build-'+i,1000,h,`${label} · ${tag} · ${date}. Open release.`,art,`
    @keyframes enter{0%{transform:translate(-4px,4px);opacity:.35}100%{transform:translate(0,0);opacity:1}}
    .arrow{animation:enter .8s ease-out both}`);
}

export function footer(count){
  const art=frame(1000,60,'#1b2027')+icon('repo',26,17,25,'#ced5dd')+
   bySize(text(67,38,'All repositories',22,paper,600)+text(907,38,count+' public',20,muted,500,'end'),
          text(68,41,'All repositories',34,paper,600)+text(906,41,count+' public',32,muted,500,'end'))+
   icon('arrow-right',944,17,25,paper);
  return panel('browse',1000,60,'Browse all '+count+' public repositories',art);
}
