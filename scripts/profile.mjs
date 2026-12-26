import {panel,frame,strip,text,title,icon,arrow,mark,rect,motion,bySize,paper,muted,accent,honey} from './ui.mjs';

// This miniature plot represents real days, including the quiet ones.
export function header(stats){
  const days=stats.weeks.flatMap(w=>w.days).filter(d=>d.n!==null).slice(-30);
  const n=days.reduce((sum,d)=>sum+d.n,0);
  const max=Math.max(1,...days.map(d=>d.n));
  const range=days.length===1?'Today':'Last '+days.length+' days';
  const bars=days.map(({n},i)=>{
    const x=953-12*(days.length-i-1),height=n?Math.max(5,Math.round(64*n/max)):3;
    const fill=n===max?accent:n?'#a3abb6':'#39414b';
    return rect(x,103-height,8,height,2,fill)+
      (n?motion('highlight',rect(x,103-height,8,height,2,paper),(-9+i*.18).toFixed(2),'opacity="0"'):'');
  }).join('');
  const art=frame(1000,163,'#101419')+
    bySize(title(31,79,'Ra Kib',67)+text(251,73,'wrakeeb.my.id',22,muted,500)+arrow(395,55,20)+
      text(34,127,'I build Windows and Android apps for my own setup.',23,'#d3d8de'),
      title(26,76,'Ra Kib',75)+text(276,68,'wrakeeb.my.id',34,muted,600)+arrow(503,42,30)+
      text(29,132,'Windows & Android developer',38,paper,500))+
    bars+bySize(text(611,136,range,20,muted)+text(963,136,n+(n===1?' contribution':' contributions'),20,paper,600,'end'),
                text(963,143,n+' in '+days.length+(days.length===1?' day':' days'),34,paper,600,'end'));
  return panel('intro',1000,163,`Ra Kib, also known as Wrakeeb. Windows and Android developer. ${range} · ${n} GitHub contributions. Visit wrakeeb.my.id.`,art,`
    @keyframes brush{0%,16%,100%{opacity:0}6%{opacity:.65}}
    .highlight{animation:brush 9s ease-in-out infinite}`);
}
export function menu(label,index) {
  const glyph=['apps','graph','code','tag'][index];
  const start=[67,73,82,67][index],compact=[34,39,56,32][index];
  const art=strip(250,52,index===0?'first':index===3?'last':'middle','#1b2027')+
    bySize(icon(glyph,start,15,22,'#b6beca')+text(start+34,34,label,21,paper,600),
           icon(glyph,compact,12,28,'#c2c9d3')+text(compact+39,37,label,31,paper,600));
  return panel('go-'+label.toLowerCase(),250,52,'Jump to '+label,art);
}

const surface='#201d1b';
export function nectarLink(commits) {
  const count=commits==null?'History':commits+(commits===1?' commit':' commits');
  const art=strip(600,168,'first',surface)+
    bySize(mark('nectar',22,20,47)+title(82,54,'NectarLink',33)+
      text(268,52,'Contributor',21,honey,600)+
      text(27,97,'I added single-app sharing, video quality controls',21,'#ece7df')+
      text(27,126,'and the option to unlock Windows from a phone.',21,'#ece7df')+
      icon('git-commit',413,33,21,'#dbbd99')+text(442,51,count,19,'#ffe0b9',500)+arrow(550,34,18,honey),
      mark('nectar',20,19,62)+title(98,64,'NectarLink',47)+arrow(515,31,32,honey)+
      text(25,125,'Contributor  ·  '+count,36,honey,600));
  return panel('nectarlink',600,168,`NectarLink contributor · ${count}. My work includes single-app sharing, 1440p and 90 fps options, and phone unlock for Windows. View my upstream commits.`,art);
}

// Compact version of the selector shown in thtbee/nectarlink#1484.
export function quality(){
  function segment(y,items,delay){
    const width=344/items.length;
    return rect(17,y,344,36,18,'#141516','stroke="#605852" stroke-width="1.2"')+
      motion('choose',rect(17+width*3,y,width,36,18,'#65472b'),delay)+
      items.map((s,i)=>text(17+width*(i+.5),y+24,s,17,i===3?'#ffdfb8':'#e4dfdb',500,'middle')).join('');
  }
  const art=strip(400,168,'last',surface)+
    bySize(text(20,29,'Resolution',17,'#c9bdb2',600)+text(340,28,'PR #1484',17,honey,600,'end')+arrow(347,14,17,honey)+segment(38,['480p','720p','1080p','1440p'],0)+
      text(20,104,'Frame rate',17,'#c9bdb2',600)+segment(113,['15 fps','30 fps','60 fps','90 fps'],.45),
      text(332,54,'PR #1484',32,'#cdc3b9',500,'end')+arrow(345,29,28,honey)+text(373,113,'1440p · 90 fps',43,'#ffdcaf',600,'end')+
      rect(96,138,277,4,2,'#615043')+motion('progress',rect(96,138,277,4,2,honey)));
  return panel('sharing',400,168,'PC-to-phone screen sharing. Open the merged pull request for 1440p and 90 fps options.',art,`
    @keyframes choose{0%,62%,90%,100%{transform:translateX(0)}68%,83%{transform:translateX(-86px)}}
    .choose{animation:choose 13s ease-in-out infinite}
    @keyframes progress{0%{transform:scaleX(.15)}100%{transform:scaleX(1)}}
    .progress{transform-origin:96px 140px;animation:progress 1.2s ease-out both}`);
}
