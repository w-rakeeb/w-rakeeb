// Each project card illustration uses the same 100 × 84 view. Its unanimated geometry is
// the reduced-motion frame, so the action remains legible without CSS.
import {at,dot,motion,rect,repeat,text} from './ui.mjs';

const ink='#10151c', white='#e4eaf2';
const stroke=(d,c,width=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const outline=(x,y,w,h,r,c,line=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${c}" stroke-width="${line}"/>`;

// Audio levels fall to silence while the mute key is active.
function pulse(){
  const coral='#ff8f83';
  const levels=[8,15,29,19,38,14,27,34,14,25,10,18,8].map((height,i)=>
    motion('sample',rect(5+7.2*i,23-height/2,4.4,height,2.2,coral),-(i*7%13)/10)).join('');
  const key=rect(25,51,50,30,8,'#303a46')+
    motion('press',rect(25,47,50,29,8,'#495361')+outline(25,47,50,29,8,'#657181',2)+
      rect(46.5,51,7,12,3.5,white)+stroke('M42 59a8 8 0 0 0 16 0M50 67v4',white,3)+
      motion('slash',stroke('M39 72L61 50','#495361',7)+stroke('M39 72L61 50',coral,3.5),null,'opacity="0"'));
  return {art:motion('gate',levels)+key,css:`
    @keyframes voice{0%,100%{transform:scaleY(.48)}35%{transform:scaleY(1)}73%{transform:scaleY(.26)}}
    .sample{transform-origin:0 23px;animation:voice 1.57s ease-in-out infinite}
    @keyframes mute{0%,36%,72%,100%{transform:scaleY(1)}40%,68%{transform:scaleY(.1)}}
    .gate{transform-origin:0 23px;animation:mute 7.8s ease-in-out infinite}
    @keyframes key{0%,33%,40%,65%,72%,100%{transform:translateY(0)}36%,68%{transform:translateY(5px)}}
    .press{animation:key 7.8s ease-in-out infinite}
    @keyframes slash{0%,34%,71%,100%{opacity:0}38%,67%{opacity:1}}
    .slash{animation:slash 7.8s ease-in-out infinite}`};
}

// Two independent desktop clients. Swap the foreground only when the
// windows have slid apart, keeping the profile colors attached to each.
function dual(){
  function client(color,face){
    return rect(0,0,65,51,7,'#182635')+outline(0,0,65,51,7,color,2.8)+
      rect(2,2,61,9,4,'#293c52')+dot(9,6,1.9,color)+dot(16,6,1.9,color)+
      dot(18,31,11,face)+dot(18,28,3.8,white)+
      path('M11 37c0-7 14-7 14 0a11 11 0 0 1-14 0',white)+
      rect(34,23,23,4,2,color)+dot(36,35,2.8,'#82dfb0')+rect(42,33,11,4,2,'#7798b7');
  }
  const primary=at(3,5,1,client('#7ba3cf','#4a6593'));
  const secondary=at(32,28,1,client('#72c9fd','#1a77a8'));
  const art=motion('first',primary)+motion('second',secondary)+
    motion('first',motion('focus',primary,null,'opacity="0"'));
  return {art,css:`
    @keyframes primary{0%,28%,78%,100%{transform:translate(0,0)}36%,70%{transform:translate(-1px,-3px)}44%,62%{transform:translate(0,5px)}}
    @keyframes secondary{0%,28%,78%,100%{transform:translate(0,0)}36%,70%{transform:translate(1px,3px)}44%,62%{transform:translate(0,-5px)}}
    @keyframes front{0%,33%,73%,100%{opacity:0}39%,67%{opacity:1}}
    .first{animation:primary 9s ease-in-out -1.6s infinite}
    .second{animation:secondary 9s ease-in-out -1.6s infinite}
    .focus{animation:front 9s ease-in-out -1.6s infinite}`};
}

// Click Lock blocks keystrokes and clicks, but the pointer can still move.
function lock(){
  const keys=repeat(2,r=>repeat(6,i=>rect(10+i*12,21+r*12,8,8,1.8,'#c0cbd7')))+
    rect(10,45,11,8,2,'#8999ad')+rect(25,45,38,8,2,'#c0cbd7')+rect(67,45,11,8,2,'#8999ad');
  const board=rect(3,13,83,48,8,'#202934')+outline(3,13,83,48,8,'#758292')+motion('keys',keys);
  const latch=motion('latch',stroke('M69 68V43a10 10 0 0 1 20 0v10',ink,10)+
    stroke('M69 68V43a10 10 0 0 1 20 0v10',white,5));
  const body=rect(60,48,38,32,7,ink)+rect(63,51,32,26,5,'#d1dbe6')+
    dot(79,61,4,ink)+rect(77,62,4,8,2,ink);
  const pointer=motion('pointer',stroke('M10 53l22 13-10 3-6 9Z',ink,5)+path('M10 53l22 13-10 3-6 9Z',white));
  return {art:board+latch+body+pointer,css:`
    @keyframes input{0%,32%,74%,100%{opacity:.4}39%,66%{opacity:1}}
    .keys{animation:input 9.8s ease-in-out -5s infinite}
    @keyframes latch{0%,29%,76%,100%{transform:translate(0,0)}35%,70%{transform:translateY(-12px)}}
    .latch{animation:latch 9.8s ease-in-out -5s infinite}
    @keyframes pointer{0%,24%,100%{transform:translate(0,0)}40%,62%{transform:translate(29px,-14px)}80%{transform:translate(8px,-5px)}}
    .pointer{animation:pointer 9.8s ease-in-out -5s infinite}`};
}

// The first task stays complete. The other two are checked in sequence.
function notch(){
  const peach='#ffb48d';
  function task(y,length,state){
    const check=rect(12,y,15,15,4,peach)+stroke(`M15 ${y+7}l3 3 6-6`,ink,2.7)+
      rect(34,y+6,length+6,2.5,1,'#f4d5c6');
    return outline(12,y,15,15,4,'#b38e7e',2.5)+
      rect(37,y+4,length,7,3,'#9e857d')+
      (state?motion(state,check,null,'opacity="0"'):check);
  }
  return {art:rect(3,3,94,78,10,'#2b2423')+outline(3,3,94,78,10,'#725044',2.5)+
    task(13,43)+task(35,50,'todo2')+task(57,32,'todo3'),css:`
    @keyframes secondTask{0%,18%,88%,100%{opacity:0}23%,81%{opacity:1}}
    @keyframes thirdTask{0%,41%,80%,100%{opacity:0}46%,74%{opacity:1}}
    .todo2{animation:secondTask 8.5s ease-out infinite}
    .todo3{animation:thirdTask 8.5s ease-out infinite}`};
}

// The positions stay fixed as a highlighted player moves up the leaderboard.
function tf(){
  const ranks=repeat(3,i=>text(11,24+i*25,i+1,22,'#c0c7d1',600,'middle'));
  const rows=rect(28,10,64,12,3,'#8191a6')+
    motion('rival',rect(28,35,49,12,3,'#8191a6'))+
    motion('player',motion('score',rect(28,60,34,12,3,'#ff5a71'))+
      path('M86 71l6-11 7 11Z','#ff8092'));
  return {art:ranks+rows,css:`
    @keyframes gain{0%,18%,96%,100%{transform:scaleX(1)}36%,77%{transform:scaleX(1.64)}}
    .score{transform-origin:28px 66px;animation:gain 9.5s ease-in-out -1.1s infinite}
    @keyframes climb{0%,30%,89%,100%{transform:translateY(0)}40%,79%{transform:translateY(-25px)}}
    .player{animation:climb 9.5s ease-in-out -1.1s infinite}
    @keyframes drop{0%,30%,89%,100%{transform:translateY(0);opacity:1}35%,84%{opacity:0}40%,79%{transform:translateY(25px);opacity:1}}
    .rival{animation:drop 9.5s ease-in-out -1.1s infinite}`};
}

// Mic Control's floating mute button can be dragged over another app.
function mic(){
  const device=rect(20,3,53,78,10,'#1f2730')+outline(20,3,53,78,10,'#718396',3)+
    rect(40,10,13,3,1.5,'#73869a')+dot(46,29,7,'#8095ad')+
    path('M33 48c0-15 26-15 26 0Z','#8095ad')+rect(37,72,18,3,1.5,'#657588');
  const disc=dot(70,56,24,ink)+dot(70,56,21,'#287d70')+
    motion('muteColor',dot(70,56,21,'#bd4856'),null,'opacity="0"');
  const glyph=rect(65.5,41.5,9,18,4.5,white)+
    stroke('M61 54a9 9 0 0 0 18 0M70 63v6',white,3)+
    motion('muteColor',stroke('M57 69L83 43','#bd4856',7)+stroke('M57 69L83 43',white,3.3),null,'opacity="0"');
  return {art:device+motion('drag',motion('tap',disc+glyph)),css:`
    @keyframes drag{0%,25%,90%,100%{transform:translate(0,0)}37%,78%{transform:translate(-43px,-18px)}}
    .drag{animation:drag 11s ease-in-out -4.4s infinite}
    @keyframes tap{0%,43%,51%,64%,72%,100%{transform:scale(1)}47%,68%{transform:scale(.83)}}
    .tap{transform-origin:70px 56px;animation:tap 11s ease-in-out -4.4s infinite}
    @keyframes quickMute{0%,45%,71%,100%{opacity:0}48%,68%{opacity:1}}
    .muteColor{animation:quickMute 11s ease-in-out -4.4s infinite}`};
}

export const demos={pulse,dual,lock,notch,tf,mic};

// One shared timeline for screen mirroring, batch photos, and shared audio.
// The devices never move. The phone layout shortens only the space between them.
export function pairing(compact=false){
  const pc=compact?98:164, travel=pc-56, amber='#ffba70', rim='#90a1b5';
  const hidden=(name,body)=>motion(name,body,null,'opacity="0"');
  const image=(i)=>{
    const [sky,sun,land,front]=[
      ['#844332','#ffdb97','#e98754','#492f35'],
      ['#326078','#a3e4fa','#61b1ca','#22394d'],
      ['#28574e','#deedb4','#74bd8f','#1a393a']
    ][i];
    return rect(0,0,72,52,5,sky)+dot(49,16,9,sun)+
      path('M0 38L22 14 46 39 59 25 72 40V47H0Z',land)+
      path('M0 40L20 30 35 41 58 32 72 39V47Q72 52 67 52H5Q0 52 0 47Z',front);
  };
  const pointer=motion('cursor',path('M0 0L2 19 7 14 11 21 15 19 11 12 18 11Z',white));
  const mirror=image(0)+at(23,24,1,pointer);
  const photos=repeat(3,i=>at(0,i*16,1,
    rect(0,0,28,14,2,'#394351')+at(1,1,.23,image(i))+
    dot(22,7,4.5,amber)+stroke('M20 7l1.4 1.5L24 5.5',ink,1.6)));
  const slots=repeat(3,i=>at(7+i*25,14,1,
    rect(0,0,23,25,3,'#35404d')+hidden('received'+i,at(1,2,.29,image(i))+rect(4,20,14,2,1,rim))));
  const speaker=path('M0 8H6L14 1V25L6 18H0Z',amber)+
    stroke('M18 8q4 5 0 10',amber,2.6)+motion('volume',stroke('M22 4q8 9 0 18',amber,2.6));
  const level=rect(0,0,24,4,2,'#52606e')+motion('louder',rect(0,0,24,4,2,amber));
  const wave=(n,w,h)=>repeat(n,i=>{
    const v=(.25+.75*Math.abs(Math.sin(i*2.05+.2)))*h;
    return motion('freq',rect((i+.5)*w/n-1.55,-v/2,3.1,v,1.55,i%3===0?'#ffdaab':amber),-(i*3%7)*.12);
  });
  const handset=rect(2,2,36,68,8,ink)+outline(2,2,36,68,8,rim,2.8)+
    rect(5,5,30,62,5,'#212a34')+rect(14,6,12,3.5,2,ink)+rect(13,62,14,2,1,white)+
    motion('mirrored',at(5.6,24,.4,mirror)+rect(12,49,16,1.9,1,'#8393a6'))+
    hidden('gallery',at(6,12,1,photos))+
    hidden('audio',at(7,17,1,speaker)+at(8,49,1,level));
  const desktop=at(pc,5,1,
    rect(38,50,12,11,1,'#6c7d90')+rect(24,59,40,3.5,1.75,rim)+
    rect(0,0,88,52,6,ink)+outline(0,0,88,52,6,rim,2.8)+
    rect(4,4,80,44,3,'#222d38')+
    motion('mirrored',`<g transform="translate(4 4) scale(1.111 .77)">${mirror}</g>`)+
    hidden('gallery',rect(8,8,22,2.6,1,amber)+slots)+
    hidden('audio',at(10,23,1,wave(12,68,32)))+
    rect(4,43,80,5,2,ink)+repeat(4,i=>rect(32+7*i,44,3,3,.8,['#85bef5',amber,white,'#89c9bd'][i])));
  const line=rect(0,-1.4,travel,2.8,1.4,'#596471');
  const packet=dot(0,0,5,amber)+dot(0,0,2.6,'#fff0cc');
  const stream=motion('mirrored',line+hidden('back',packet)+at(travel/2,0,1,
    motion('confirm',dot(0,0,16,'#15191f')+dot(0,0,12,amber)+stroke('M-5 0l3.6 3.6 6.8-7.2',ink,3))));
  const cards=repeat(3,i=>hidden('file file'+i,
    rect(-13,-10,26,20,3,white)+at(-11,-8,.306,image(i))));
  const bridge=at(47,36,1,`<g style="--travel:${travel}px">`+stream+
    hidden('gallery',line+cards)+hidden('audio',wave(compact?7:16,travel,27))+'</g>');
  return handset+bridge+desktop;
}

export const pairingCSS=`
  .mirrored,.gallery,.audio,.file,.received0,.received1,.received2,.cursor,.back,.confirm,.louder,.volume{animation:16s ease-in-out infinite}
  @keyframes mirror{0%,27%,99%,100%{opacity:1}30%,96%{opacity:0}}
  @keyframes copy{0%,28%,64%,100%{opacity:0}31%,61%{opacity:1}}
  @keyframes share{0%,62%,98%,100%{opacity:0}65%,95%{opacity:1}}
  .mirrored{animation-name:mirror}.gallery{animation-name:copy}.audio{animation-name:share}
  @keyframes cursor{0%,4%,27%,100%{transform:translate(0,0)}14%,18%{transform:translate(20px,-14px)}}
  .cursor{animation-name:cursor}
  @keyframes stream{0%,2%{transform:translateX(var(--travel))}15%,100%{transform:translateX(0)}0%,17%,100%{opacity:0}3%,14%{opacity:1}}
  .back{animation-name:stream}
  @keyframes paired{0%,14%,30%,100%{opacity:0}17%,27%{opacity:1}}
  .confirm{animation-name:paired}
  @keyframes send{0%,32%{transform:translate(0,0) scale(.6);opacity:0}33%{opacity:1}36%{transform:translate(calc(var(--travel) * .5),-5px) scale(1);opacity:1}39%{opacity:1}40%,100%{transform:translate(var(--travel),0) scale(.6);opacity:0}}
  .file{animation-name:send}
  @keyframes arrive{0%,38%,100%{opacity:0}40%,68%{opacity:1}71%{opacity:0}}
  .received0,.received1,.received2{animation-name:arrive}
  .file1,.received1{animation-delay:1.12s}.file2,.received2{animation-delay:2.24s}
  @keyframes bounce{0%,100%{transform:scaleY(.38)}30%{transform:scaleY(1)}65%{transform:scaleY(.55)}}
  .freq{animation:bounce .98s ease-in-out infinite}
  @keyframes gain{0%,68%,95%,100%{transform:scaleX(.26)}78%,88%{transform:scaleX(1)}}
  .louder{animation-name:gain}
  @keyframes ring{0%,70%,94%,100%{opacity:0}77%,89%{opacity:1}}
  .volume{animation-name:ring}`;
