import {panel,frame,at,group,rect,circle,path,stroke,text,title,repeat,motion,arrow,icon,mark,grey,red,white} from './ui.mjs';
const colors=['#ff5946','#ff9475','#fff0df','#bbbcc5','#747985','#5b5d66'];
const responsive='.small{display:none}@media(max-width:550px){.small{display:inline}.full{display:none}}';
function bySize(full,small){
 return '<g class="full">'+full+'</g><g class="small">'+small+'</g>';
}
export function activity({weeks,total,active,year,peak}){
 const best=Math.max(0,...weeks.map(w=>w.sum)), left=(1000-weeks.length*17.3)/2;
 let art=frame(1000,368)+bySize(title(36,46,'GitHub activity',32),title(36,48,'GitHub activity',40))+
 text(902,45,year,26,'#dddde3',600,'end')+arrow(933,24,22);
 const measures=[['Contributions',total],['Active days',active],['Best week',best],['Best day',peak]];
 measures.forEach(([label,n],i)=>{
  const x=[40,315,555,800][i];
  art+=text(x,103,n.toLocaleString('en-US'),48,i===0?'#ff6858':white,700,'start','letter-spacing="-3"')+
   bySize(text(x,134,label,21,grey),text(x,139,label,36,grey));
 });
 let bars='',cells='',labels='';
 for(let i=0;i<weeks.length;i++){
  const {sum,days}=weeks[i],x=+(left+i*17.3).toFixed(1);
  if(sum){
   const h=+(Math.max(4,48*sum/best)).toFixed(1);
   bars+=motion('bar',rect(x,199-h,14.2,h,3,sum===best?'#ffb89c':'#ff5946'),(-6.5+i*.1).toFixed(2));
  }
  let lights='';
  for(const {n,date,row} of days){
   if(date.endsWith('-01')){
    const m=Number(date.slice(5,7))-1, month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m];
    labels+=bySize(text(x,349,month,20,grey),m%2===0?text(x,354,month,34,grey):'');
   }
   if(n===null)continue;
   const y=210+row*17.3, color=['#292a30','#8e3029','#cf3c2f','#ff654a','#ffc3a5'][n>=12?4:n>=6?3:n>=3?2:n?1:0];
   cells+=rect(x,y,14.2,14.2,3,color);
   if(n)lights+=rect(x,y,14.2,14.2,3,white);
  }
  if(lights)cells+=motion('scan',lights,(-6.5+i*.1).toFixed(2),'opacity="0"');
 }

 // Only show the key in the empty early-year space.
 if(best&&!weeks.slice(0,22).some(w=>w.sum)){
   const peakDays=weeks.find(w=>w.sum===best).days.filter(d=>d.n!==null);
   const format=d=>new Date(d.date).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'});
   const first=format(peakDays[0]),last=format(peakDays.at(-1));
   art+=bySize(text(42,189,'Busiest week   '+first+' – '+last,21,grey),'');
 }
 art+=bars+cells+labels;
 return panel('activity',1000,368,`${year} · ${total} contributions on ${active} days. Most in a week: ${best}. Most in a day: ${peak}. Open GitHub’s calendar.`,art,`
 @keyframes light{0%,100%,19%{opacity:0}8%{opacity:.88}}
 @keyframes lift{0%,19%,100%{filter:brightness(1)}9%{filter:brightness(1.9)}}
 .bar{transform-origin:0 199px;animation:lift 6.8s ease-in-out infinite}
 .scan{animation:light 6.8s ease-in-out infinite}`,responsive);
}
export function codePanel(repos){
 const counts=new Map();
 for(const r of repos)if(r.primaryLanguage)counts.set(r.primaryLanguage.name,1+(counts.get(r.primaryLanguage.name)||0));
 let entries=[...counts].sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'en'));
 if(!entries.length)throw Error('No primary language data');
 const total=entries.reduce((n,[,m])=>n+m,0);
 if(entries.length>6)entries=[...entries.slice(0,5),['Other',entries.slice(5).reduce((n,[,m])=>n+m,0)]];
 let arcs='',rows='',offset=0;
 const unit=100/total;
 const height=Math.max(260,entries.length*40+70);
 const cy=(height+37)/2;
 for(const [i,[name,n]] of entries.entries()){
  const col=colors[i],share=unit*n,y=45+i*40;
  arcs+=circle(0,0,112,'none',`stroke="${col}" stroke-width="27" pathLength="100" stroke-dasharray="${Math.max(.05,share-.72)} 100" stroke-dashoffset="-${offset}"`);
  offset+=share;
  const label=name.length>13?name.slice(0,12)+'…':name;
  rows+=circle(394,y-7,7,col)+bySize(text(419,y,label,24,white,600),text(417,y+5,label,32,white,600,'start',label.length>11?'textLength="224" lengthAdjust="spacingAndGlyphs"':''))+
   rect(664,y-14,211,12,6,'#292a2f')+
   motion('fill',rect(664,y-14,Math.max(6,211*n/entries[0][1]),12,6,col),-i*.27)+text(952,y+3,n,30,white,600,'end');
 }
 const donut=at(157,cy,.73,motion('disc',group('rotate(-90)',arcs))+
  text(0,8,total,65,white,700,'middle','letter-spacing="-3"')+text(0,43,'projects',25,grey,500,'middle'));
 const art=frame(1000,height)+bySize(title(38,46,'Languages',32),title(38,46,'Languages',40))+donut+rows+
  bySize(text(385,height-20,'Primary language per public project, excluding forks',20,grey),
  text(385,height-18,'Public projects, no forks',30,grey));
 return panel('languages',1000,height,'Public projects by primary language · '+entries.map(([l,n])=>l+' '+n).join(', '),art,`
 @keyframes disc{0%,100%{transform:rotate(-6deg)}48%{transform:rotate(16deg)}}
 @keyframes extend{0%,68%,100%{opacity:1}78%{opacity:.53}91%{opacity:1}}
 .disc{animation:disc 11s ease-in-out infinite}
 .fill{transform-origin:664px 0;animation:extend 10s ease-in-out infinite}`,responsive);
}

const displayNames={
 'call-scheduler-android':'Call Scheduler','dual-spotify':'Dual Spotify','dual-steam':'Dual Steam',
 'dual-discord':'Dual Discord','wrakeeb-launcher':'Wrakeeb Launcher','mic-control-android':'Mic Control',
 'running-services':'Running Services','Codex-Discord-Rich-Presence':'Codex Discord Presence',
 'brightness-control':'Brightness Control','vencord-auto-repair':'Vencord Auto Repair'
};
export function releasePanel({name,latestRelease:r},i){
 const date=new Date(r.publishedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const label=displayNames[name]||name,tag=r.tagName;
 const fit=(s,limit)=>s.length>limit?s.slice(0,limit-1)+'…':s;
 const first=i===0, h=first?130:74;
 const symbol=group('translate(38 34)',icon('Releases',0,0,1.15,'#ff7464'));
 const body=symbol+
  bySize(text(90,56,fit(label,22),24,white,600)+text(545,56,fit(tag,16),21,'#ffc5be',600,'middle')+
   text(863,56,date,21,grey,500,'end'),
   text(86,40,fit(label,21),33,white,600)+text(86,74,date,28,grey)+text(857,60,fit(tag,12),34,'#ffb2a1',600,'end'))+
  circle(931,47,25,'#2a2b31')+motion('download',icon('download',917,32,1.15),-i*1.27);
 const art=frame(1000,h)+(first?bySize(title(36,45,'Latest releases',32),title(36,45,'Latest releases',40)):'')+at(0,first?46:-10,1,body);
 return panel('release-'+i,1000,h,`${label} · ${tag} · ${date}. Open release.`,art,`
 @keyframes down{0%,65%,100%{transform:translateY(0)}72%,87%{transform:translateY(5px)}80%{transform:translateY(-3px)}}
 .download{animation:down 4s ease-in-out infinite}`,responsive);
}
export function footer(){
 return panel('browse',1000,73,'Browse all repositories by Wrakeeb',frame(1000,73,'#f2f2ef')+
 mark(41,22,.77,'#111115')+title(107,47,'All repositories',30,'#111115')+
 motion('arrow',arrow(930,23,26,'#111115')),`@keyframes move{50%{transform:translate(5px,-5px)}}.arrow{animation:move 3s ease-in-out infinite}`);
}
