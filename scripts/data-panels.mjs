import {panel,frame,text,rect,motion,arrow,bySize,paper,muted,at,bg,icon} from './ui.mjs';

const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export function activity({weeks,total,active,year}){
  const step=920/weeks.length, left=42;
  const label=total.toLocaleString('en-US')+(total===1?' contribution':' contributions');
  const colors=['#292e35','#733b38','#af4c45','#e16659','#ff9784'];
  let body=frame(1000,284)+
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
  return panel('calendar',1000,308,year+' · '+label+' across '+active+' days.',at(0,24,1,body),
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

export function browse(repos){
  const primary=new Map();
  for(const {primaryLanguage:l} of repos)if(l)primary.set(l.name,(primary.get(l.name)||0)+1);
  const languages=[...primary].sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'en')).map(([l])=>l);
  const surface=rect(0,0,429,118,16,bg);
  const body=bySize(text(40,43,fit(languages.slice(0,3).join(' · '),13),21,muted)+text(40,86,'All repos',27,paper,600)+icon('arrow-right',356,44,30),
    text(32,43,fit(languages.slice(0,2).join(' · '),8.3),33,muted)+text(32,91,'All repos',39,paper,600)+icon('arrow-right',355,39,38));
  return panel('repos',440,136,'All my repos. Languages include '+languages.join(', ')+'.',at(11,18,1,surface+body),'',{
    height:218,
    art:at(11,18,1,frame(429,200)+text(32,74,fit(languages.slice(0,2).join(' · '),8),41,muted)+
      text(32,149,'All repos',47,paper,600)+icon('arrow-right',342,111,46))
  });
}
