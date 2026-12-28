import {at, dot, mark, motion, rect, repeat} from './ui.mjs';

// The progress rail and the two changes in each miniature share one timeline.
// With the stylesheet removed the release is complete.
export const releaseCSS=`
  .install,.stage1,.stage2{animation:8s ease-in-out infinite}
  @keyframes install{0%,5%{transform:scaleX(.04)}31%{transform:scaleX(.49)}42%{transform:scaleX(.58)}65%,100%{transform:scaleX(1)}0%,98%,100%{opacity:0}6%,88%{opacity:1}}
  .install{animation-name:install}
  @keyframes firstStep{0%,24%,98%,100%{opacity:0}32%,89%{opacity:1}}
  @keyframes secondStep{0%,54%,96%,100%{opacity:0}63%,87%{opacity:1}}
  .stage1{animation-name:firstStep}
  .stage2{animation-name:secondStep}`;

export function latestReleases(repos){
  const projects=repos.filter(({latestRelease:r})=>r&&r.publishedAt&&!r.isDraft&&!r.isPrerelease)
    .sort((a,b)=>b.latestRelease.publishedAt.localeCompare(a.latestRelease.publishedAt));
  if(!projects.length)throw Error('Incomplete release history');
  return projects.slice(0,3);
}

const ink='#171c23', dim='#536173', soft='#a1afbf';
const line=(d,color,width=3)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const bar=(x,y,w,color,h=5)=>rect(x,y,w,h,h/2,color);
const step=(i,art)=>motion('stage'+i,art);
const tick=(x,y,color)=>at(x,y,1,line('M0 5l4 4 9-10',color,3.6));

// Each app gets a 40 × 40 mark and 56 × 40 of space for its action.
function checklist(c){
  return repeat(2,i=>at(0,3+20*i,1,
    rect(0,0,14,14,4,dim)+bar(21,4,i?28:35,soft,6)+
    step(i+1,rect(0,0,14,14,4,c)+line('M3.5 7l2.4 2.4 4.6-5',ink,2.2)+bar(18,6,i?34:40,c,2))));
}
function waveform(c){
  return repeat(8,i=>{
    const h=[12,20,31,16,38,24,13,8][i];
    return dot(3+i*7,20,2.3,dim)+step(i<4?1:2,bar(1+i*7,20-h/2,4.5,c,h));
  });
}
function clients(c){
  const pane=(x,y,col)=>at(x,y,1,rect(0,0,35,26,5,ink)+rect(1,1,33,24,4,col)+
    rect(4,7,27,15,2,'#283240')+dot(11,14.5,4,col)+bar(18,13,9,col,3));
  return pane(0,0,dim)+step(1,pane(0,0,soft))+step(2,pane(20,14,c));
}
function keys(c){
  return repeat(2,r=>repeat(5,i=>rect(i*11,5+r*10,8,7,1.4,soft)))+bar(8,26,35,dim,6)+
    step(1,rect(23,15,34,25,5,ink)+rect(26,18,28,19,4,c)+dot(40,27,3,ink))+
    step(2,line('M32 18v-5a8 8 0 0 1 16 0v5',ink,8)+line('M32 18v-5a8 8 0 0 1 16 0v5',c,4));
}
function sliders(c){
  return repeat(2,i=>at(0,10+i*20,1,bar(0,-2,56,dim,4)+
    step(i+1,bar(0,-2,i?18:39,c,4)+dot(i?18:39,0,6,c))));
}
function ranks(c){
  return bar(0,4,37,soft,7)+bar(0,17,30,dim,7)+bar(0,30,19,dim,7)+
    step(1,bar(0,17,30,c,7))+step(2,bar(0,4,43,c,7)+bar(0,17,30,dim,7)+line('M50 26V13m-5 5 5-5 5 5',c));
}
function notes(c){
  return repeat(3,i=>at(0,i*13+4,1,bar(0,0,55-i*6,dim)+
    (i===0?bar(0,0,55,soft):step(i,bar(0,0,55-i*6,c)))));
}
function library(c){
  return repeat(6,i=>at((i%3)*20,Math.floor(i/3)*20+2,1,rect(0,0,15,15,3,dim)+
    step(i<3?1:2,rect(0,0,15,15,3,i===1?c:soft))));
}
function presence(c){
  return bar(0,5,50,soft,6)+bar(0,17,38,dim)+
    step(1,dot(5,33,5,c))+step(2,bar(15,30,27,c,6));
}
function repair(c){
  return line('M2 8l11 10L2 28',soft,4)+step(1,bar(17,26,15,soft,4))+
    step(2,dot(44,18,12,c)+tick(38,14,ink));
}
function schedule(c){
  return rect(0,4,35,33,6,dim)+bar(0,4,35,c,7)+repeat(3,i=>dot(8+i*9,18,2.6,soft))+
    step(1,dot(17,27,3.5,c))+step(2,dot(41,25,16,ink)+dot(41,25,13,c)+line('M41 18v7l5 3',ink));
}

export const workspaceCSS=`
@keyframes mcUse {
  0%,10%,100%{transform:scaleX(1);fill:#9faaff}
  33%{transform:scaleX(.29);fill:#9faaff}
  41%,82%{transform:scaleX(.12);fill:#ff887d}
}
@keyframes mcMove {
  0%,42%,94%,100%{transform:translateY(0)}
  53%,83%{transform:translateY(22px)}
}
@keyframes mcNext {
  0%,41%,100%{fill:#60708a}
  54%,83%{fill:#9faaff}
}
.mcQuota{animation:mcUse 8s ease-in-out infinite}
.mcActive{animation:mcMove 8s cubic-bezier(.55,0,.21,1) infinite}
.mcNext{animation:mcNext 8s ease-in-out infinite}`;

// Match Overview's per-workspace 5-hour and weekly meters. The left
// pointer follows the active row as its short-term allowance runs low.
function workspaces(c){
  const rail=(y,w,klass)=>at(14,y,1,rect(0,0,42,6,3,'#404b5e')+
    '<rect class="'+klass+'" width="'+w+'" height="6" rx="3" fill="'+(klass==='mcNext'?'#60708a':c)+'"/>'+
    rect(0,9,42,4,2,'#404b5e')+rect(0,9,y===2?23:34,4,2,'#eeb754'));
  return rail(2,32,'mcQuota')+rail(24,39,'mcNext')+
    '<g class="mcActive"><path d="M1 4l5 4.5L1 13" fill="none" stroke="#f3f6ff" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></g>';
}

// Marks for the smaller utilities use a single stroke on a tinted square.
const glyphs={
  chat:'M7 8H33V27H20L12 33V27H7ZM14 17h12',
  audio:'M16 28V11l15-3v17M16 28a5 4 0 1 1-5-4h5M31 25a5 4 0 1 1-5-4h5',
  display:'M6 8H34V27H6ZM20 28v5m-7 0h14M15 17h10',
  paper:'M8 6H32V24L23 34H8ZM23 33V24H32M14 14h12m-12 5h8',
  code:'M13 12l-8 8 8 8m14-16 8 8-8 8M23 8l-6 24',
  launcher:'M7 7h10v10H7ZM23 7h10v10H23ZM7 23h10v10H7ZM23 23h10v10H23Z',
  watch:'M6 21h6l5-12 6 22 5-10h6',
  call:'M8 7h7l3 8-5 4q3 6 9 9l4-5 8 3v7C19 36 4 21 8 7Z',
  shield:'M20 5l13 5v9q0 10-13 16Q7 29 7 19v-9ZM14 20l4 4 8-9'
};

// Repository, display name, accent, icon and the action shown during the update.
const projects=new Map([
  ['multi-codex',       ['Multi Codex',       '#9faaff','multi', workspaces]],
  ['workspace-switcher',['Multi Codex',       '#9faaff','multi', workspaces]],
  ['notch-android',     ['Notch',             '#ffac80','notch', checklist]],
  ['tf-track',          ['TF TRACK',          '#ff637b','tf',    ranks]],
  ['click-lock',        ['Click Lock',        '#c2d4e6','lock',  keys]],
  ['mic-control-android',['Mic Control',      '#69d1bd','mic',   sliders]],
  ['pulsemute',         ['PulseMute',         '#ff9184','pulse', waveform]],
  ['dual-steam',        ['Dual Steam',        '#76caff','dual',  clients]],
  ['dual-discord',      ['Dual Discord',      '#9c9dfb','chat',  clients]],
  ['dual-spotify',      ['Dual Spotify',      '#69d599','audio', waveform]],
  ['brightness-control',['Brightness Control','#ffd488','display',sliders]],
  ['stickyn',           ['StickyN',           '#f5d591','paper', notes]],
  ['vencord-auto-repair',['Vencord Auto Repair','#b5a5ff','shield',repair]],
  ['codex-discord-rich-presence',['Codex Discord Rich Presence','#86d9c6','code',presence]],
  ['wrakeeb-launcher',  ['Wrakeeb Launcher',  '#ff8672','launcher',library]],
  ['running-services',  ['Running Services',  '#8ac7ff','watch', presence]],
  ['call-scheduler-android',['Call Scheduler','#7bdab0','call',  schedule]]
]);

// New repositories get a stable, name-derived mosaic until they have an app mark.
function mosaic(name,c){
  let seed=0;
  for(const char of name)seed=(Math.imul(seed,31)+char.codePointAt(0))>>>0;
  return repeat(5,y=>repeat(5,x=>
    rect(5+x*6.2,5+y*6.2,5,5,1,seed & (1<<(y*5+x))?c:dim)));
}

export function releasePreview(repo){
  const key=repo.toLowerCase();
  const [name,c,icon,action]=projects.get(key) || [repo,'#9cbcf4',null,notes];
  const tile=!icon||glyphs[icon]
    ? rect(0,0,40,40,9,'#303946')+(icon?line(glyphs[icon],c):mosaic(key,c))
    : mark(icon,0,0,40);
  const art=rect(1,1,132,76,13,'#202730')+
    `<rect x="1" y="1" width="132" height="76" rx="13" fill="none" stroke="#414b58" stroke-width="2"/>`+
    at(13,11,1,tile)+at(65,11,1,action(c))+
    at(13,60,1,bar(0,0,108,'#414c59',6)+motion('install',bar(0,0,108,c,6)));
  return {name,art,tile,color:c};
}
