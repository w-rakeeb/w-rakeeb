import {panel,strip,at,rect,dot,text,title,repeat,motion,arrow,icon,mark,bySize,paper,muted,quiet,accent,bg} from './ui.mjs';

const inset='#0e1116';
const surface=(w,h)=>rect(0,0,w,h,10,inset,'stroke="#2b3038" stroke-width="1.3"');
// Small screens keep one working detail from each desktop demo.
function detail(key){
  if(key==='pulse')return at(399,26,1,repeat(9,i=>{
    const h=[11,23,14,31,19,38,15,23,11][i];
    return motion('level',rect(8*i,75-h/2,4.5,h,2,'#e7a299'),-((i*7)%19)/10);
  }));
  if(key==='dual')return at(400,84,1.7,
    rect(0,0,38,20,10,'#373e49')+
    motion('switch',rect(0,0,38,20,10,'#547dc7'))+
    motion('knob',dot(28,10,7,paper)));
  if(key==='note')return at(422,83,1,
    rect(0,0,37,37,9,'none','stroke="#9e926b" stroke-width="3"')+
    motion('checked',icon('check',3,3,31,'#ffda78'),.45));
  return text(384,114,'07',33,'#efb78f',600)+motion('colon',text(418,113,':',30,paper,600))+
    text(427,114,'30',33,'#efb78f',600);
}
function card(name,key,description,platform,copy,demo,right,animation) {
  const dx=right?4:0;
  const face=rect(dx,0,496,149,13,bg);
  const desktop=mark(key,24,22,38)+title(74,51,name,27)+
    text(25,91,copy[0],20,muted)+text(25,117,copy[1],20,muted)+at(278,17,1,demo);
  const small=mark(key,21,20,48)+title(83,55,name,37)+
    text(24,118,{'pulse':'Controller mic mute','dual':'Two Steam accounts','note':'Desktop notes','calls':'Android reminders'}[key],33,muted,500)+detail(key);
  return panel(key,500,149,`${name} for ${platform}. ${description} Open repository.`,face+at(dx,0,1,bySize(desktop,small)),animation);
}

function pulse(){
  const wave=repeat(31,i=>{
    const h=7+Math.round(26*Math.abs(Math.cos(i*.66)*Math.sin(i*.27)));
    return motion('level',rect(16+5.55*i,75-h/2,3.4,h,1.5,'#e7a299'),-((i*7)%19)/10);
  });
  const demo=surface(195,114)+
    dot(20,26,4.5,accent)+text(34,32,'Microphone',17,paper,600)+
    icon('sliders',160,18,16,quiet)+wave;
  return card('PulseMute','pulse','Mute your mic with a controller or hotkey.','Windows',
    ['Mute your mic from a','controller or hotkey.'],demo,false,`
    @keyframes level{0%,100%{transform:scaleY(.48)}38%{transform:scaleY(1.12)}76%{transform:scaleY(.7)}}
    .level{transform-origin:0 75px;animation:level 2.4s ease-in-out infinite}`);
}
function dual(){
  function account(second){
    const y=second?81:33;
    return text(14,y+6,second?'Second Steam':'Main Steam',16,paper,500)+
      rect(143,y-10,38,20,10,'#373e49')+
      (second?motion('switch',rect(143,y-10,38,20,10,'#547dc7')):rect(143,y-10,38,20,10,'#547dc7'))+
      motion(second?'knob':'fixed',dot(171,y,7,paper));
  }
  const demo=surface(195,114)+account(false)+rect(12,56,171,1,0,'#2a3037')+account(true);
  return card('Dual Steam','dual','Run two Steam accounts with a shared game library.','Windows',
    ['Two Steam accounts,','one game library.'],demo,true,`
    @keyframes knob{0%,18%,100%{transform:translateX(-18px)}22%,96%{transform:translateX(0)}}
    @keyframes switch{0%,18%,100%{opacity:0}22%,96%{opacity:1}}
    .knob{animation:knob 12s ease-in-out infinite}.switch{animation:switch 12s ease-in-out infinite}`);
}
function note(){
  function task(s,y,i){
    return rect(16,y-13,16,16,4,'none','stroke="#9e926b" stroke-width="1.4"')+
      motion('checked',icon('check',17,y-13,15,'#ffda78'),i*.45)+
      text(43,y,s,16,'#eee9da',500);
  }
  const demo=rect(0,0,195,114,10,'#23211c','stroke="#423d2e"')+
    rect(16,15,49,3,1.5,'#dbbf6f')+icon('pin',160,10,17,'#e7d697')+
    task('Test hotkeys',51,0)+task('Check updates',76,1)+task('Publish build',101,2);
  return card('StickyN','note','Pin portable paper notes to your Windows desktop.','Windows',
    ['Keep notes pinned','on your desktop.'],demo,false,`
    @keyframes check{0%,8%,100%{opacity:0}11%,88%{opacity:1}}
    .checked{animation:check 14s ease-in-out infinite}`);
}
function calls(){
  const demo=surface(195,114)+
    text(14,28,'Wake-up call',16,'#d6c4b6',500)+
    text(14,66,'07',31,paper,600)+motion('colon',text(49,64,':',28,paper,600))+
    text(57,66,'30',31,paper,600)+text(97,65,'AM',16,'#efb78f',600)+
    icon('clock',155,39,23,'#efb78f')+
    [...'MTWTFSS'].map((letter,i)=>text(21+i*25,98,letter,15,i<5?'#f5c097':'#7d8490',600,'middle')).join('');
  return card('Call Scheduler','calls','Schedule calls and wake-up routines.','Android',
    ['Schedule calls and','wake-up routines.'],demo,true,`
    @keyframes tick{0%,47%,100%{opacity:1}52%,92%{opacity:.24}}
    .colon{animation:tick 2s linear infinite}`);
}
export const showcase=()=>[pulse(),dual(),note(),calls()];

export function shortcut(index,name,key,description){
  const pos=['first','middle','last'][index%3],w=pos==='last'?334:333;
  const symbol=key==='brightness'?icon('sun',23,13,23):mark(key,20,10,29);
  const face=strip(w,50,pos,'#181d24');
  const art=face+bySize(symbol+text(60,32,name,20,'#dce0e6',500)+arrow(295,16,18,quiet),
    text(w/2,35,name,name.length>13?33:35,paper,600,'middle'));
  return panel('more-'+index,w,50,name+' · '+description,art);
}
