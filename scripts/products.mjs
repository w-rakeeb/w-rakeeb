import {panel,frame,at,mark,title,text,link,row,bySize,muted,paper} from './ui.mjs';
import {demos} from './demos.mjs';

const surfaces={pulse:'#ff8878',dual:'#64baff',lock:'#a9c2dc',notch:'#ffac80',tf:'#f54b64',mic:'#63cebd'};
// Borrow just enough color from each app to set its working area apart.
function surface(key,width,height){
  const tone=`<defs><linearGradient id="app" x1=".32" y1=".7" x2="1" y2="0">
    <stop stop-color="${surfaces[key]}" stop-opacity="0"/>
    <stop offset="1" stop-color="${surfaces[key]}" stop-opacity=".074"/>
  </linearGradient></defs>`;
  return tone+frame(width,height)+frame(width,height,'url(#app)');
}

const windows=[
  ['pulse','PulseMute','PulseMute','Mic mute hotkeys'],
  ['dual','dual-steam','Dual Steam','Two Steam accounts'],
  ['lock','click-lock','Click Lock','Lock keys & mouse']
];
const android=[
  ['notch','notch-android','Notch','Notes & reminders'],
  ['tf','tf-track','TF TRACK','THE FINALS roster'],
  ['mic','mic-control-android','Mic Control','Floating mic switch']
];

function platformMark(platform) {
  const shape=platform==='Windows'
    ? '<path fill="#a6b1be" d="M0 0h8v8H0zM10 0h8v8h-8zM0 10h8v8H0zM10 10h8v8h-8z"/>'
    : '<path fill="none" stroke="#a6b1be" stroke-width="1.6" stroke-linecap="round" d="M5 6 3 2m10 4 2-4"/><path fill="#a6b1be" d="M-1 15a10 10 0 0 1 20 0Z"/><circle cx="5" cy="10" r="1.3"/><circle cx="13" cy="10" r="1.3"/>';
  return at(27,87,1,shape);
}

function project([key,repo,name,caption],column,platform,root){
  // The two 22-unit gaps sit inside the links. Keep the artwork within
  // the original card surfaces, including the taller phone layout.
  const w=[330,340,330][column], x=[0,11,11][column], width=[319,318,319][column];
  const {art:demo,css}=demos[key]();
  const large=mark(key,26,22,43)+(key==='tf'?text(83,54,name,27,paper,700):title(83,54,name,27))+platformMark(platform)+text(54,104,caption,21,muted)+
    at(236,33,.68,demo);
  const compact=mark(key,65,14,52)+at(166,6,.78,demo)+text(width/2,111,name,42,paper,600,'middle');
  const art=at(x,18,1,surface(key,width,134)+bySize(large,compact));
  const phone=at(x,18,1,surface(key,width,194)+mark(key,49,25,78)+at(161,17,1.09,demo)+
    text(width/2,160,name,45,paper,600,'middle'));
  const card=panel(key,w,152,name+' · '+caption+' · '+platform,art,css,{height:212,art:phone});
  return link(card,root+'/'+repo,w/10);
}

export function projectRows(root){
  return [windows,android].map((apps,i)=>row(...apps.map((app,j)=>
    project(app,j,i===0?'Windows':'Android',root))));
}
