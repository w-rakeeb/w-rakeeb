import {panel,frame,at,mark,title,text,link,row,motion,bySize,muted,paper} from './ui.mjs';

// The first row runs on Windows and the second runs on Android.
const windows=[
  ['pulse','PulseMute','PulseMute','Mic mute hotkeys'],
  ['dual','dual-steam','Dual Steam','Two Steam accounts'],
  ['lock','click-lock','Click Lock','Keyboard & mouse lock']
];
const android=[
  ['notch','notch-android','Notch','Notes & reminders'],
  ['tf','tf-track','TF Track','THE FINALS match log'],
  ['mic','mic-control-android','Mic Control','Floating mic switch']
];

function project([key,repo,name,caption],column,platform,root){
  // Two 22-unit gaps sit inside the linked areas. The outer edges stay flush.
  const w=[330,340,330][column], x=[0,11,11][column], width=[319,318,319][column];
  // A short entrance, then the icons stay put while visitors read.
  const delay=column*.085+(platform==='Android' ? 0.25 : 0);
  const logo=(left,top,size)=>motion('app',mark(key,left,top,size),delay);
  const large=logo(26,22,43)+title(83,54,name,27)+text(27,104,caption,21,muted);
  const compact=logo(133,14,52)+text(width/2,111,name,42,paper,600,'middle');
  const art=at(x,18,1,frame(width,134)+bySize(large,compact));
  const phone=at(x,18,1,frame(width,194)+logo(120,25,78)+text(width/2,160,name,45,paper,600,'middle'));
  const card=panel(key,w,152,name+' · '+caption+' · '+platform,art,
    '@keyframes enter{from{transform:translateY(6px);opacity:.55}to{transform:translateY(0);opacity:1}}.app{animation:enter .55s ease-out both}',
    {height:212,art:phone});
  return link(card,root+'/'+repo,w/10);
}

export function projectRows(root){
  return [windows,android].map((apps,i)=>row(...apps.map((app,j)=>
    project(app,j,i===0?'Windows':'Android',root))));
}
