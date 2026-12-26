import {panel,frame,at,group,rect,circle,path,stroke,text,title,gradient,light,repeat,motion,mark,mic,arrow,icon,white,red} from './ui.mjs';

// Orthographic projection of a programmable audio pad. The top, shell and keys
// share a basis, so a depressed key travels along the depth axis of the case.
function pad(){
 const face='matrix(1 .255 -.49 .83 0 0)';
 const project=(z,body)=>group('translate(0 '+z+') '+face,body);
 let deck=project(57,rect(-8,-6,384,341,46,'#000','opacity=".85" filter="url(#soft)"'));
 deck+=repeat(29,i=>project(32-i,rect(0,0,366,324,42,i===24?'#070708':'url(#body)')));
 deck+=project(2,rect(0,0,366,324,42,'url(#bevel)')+rect(2,2,362,320,40,'url(#shell)'));
 for(const [x,y] of [[18,24],[348,24],[18,300],[348,300]])deck+=project(0,circle(x,y,4.2,'#141517','stroke="#66676c"')+stroke('M'+(x-2)+' '+y+'h4','#494b4f',1.5));
 const meter=repeat(31,i=>{
   const height=10+Math.round(36*Math.abs(Math.sin(i*.87)*Math.cos(i*.24)));
   return motion('meter',rect(47+5.9*i,64-height/2,3.7,height,1.8,i<22?'#f8f7f2':'#ff5944'),-(i%9)*.12);
 });
 deck+=project(0,rect(31,26,216,74,15,'#5b5b5d')+rect(31,24,216,74,15,'#040506')+rect(35,29,208,66,12,'#0c0c0d')+
   motion('on',meter)+motion('off',rect(48,62,182,3,1.5,red),0,'opacity="0"'));
 for(let i=0;i<21;i++)deck+=project(1-i,circle(294,63,39-i*.08,i===0?'#080808':'url(#metal)'));
 deck+=project(-20,circle(294,63,37.5,'url(#rim)')+circle(294,63,35.5,'url(#dial)')+
  repeat(48,i=>group('rotate('+i*7.5+' 294 63)',stroke('M294 29v3','#151517',1.4)))+
  motion('dial',stroke('M294 33v12','#ff674c',4)));
 const symbols=[
   icon('Projects',-15,-15,1.25,'#eeeeef'),
   stroke('M-7 -9L-18 0L-7 9M7 -9L18 0L7 9M3 -15L-3 15',white,3),
   mic(0,0,.89,white)+motion('off',stroke('M-17 17L17 -17','#e93024',8)+stroke('M-17 17L17 -17',white,3.5),0,'opacity="0"'),
   stroke('M-17 -13v26M14 -12L-5 0l19 12Z',white,3),
   path('M-9 -15L14 0L-9 15Z',white),
   stroke('M17 -13v26M-14 -12L5 0l-19 12Z',white,3)
 ];
 symbols.forEach((symbol,i)=>{
   const x=32+(i%3)*103,y=128+Math.floor(i/3)*91,hot=i===2;
   const key=(z,body)=>project(z,at(x,y,1,body));
   deck+=key(3,rect(-4,-4,102,89,18,'#08090b'));
   let cap=repeat(16,j=>key(1-j,rect(1+j*.18,1+j*.13,93-j*.36,80-j*.24,15,hot?'url(#redWall)':'url(#keyWall)')));
   cap+=key(-15,rect(4,3,87,76,13,hot?'#ff9a83':'#797a7e')+rect(5,4,85,74,12,hot?'url(#hot)':'url(#key)')+at(47,41,1,symbol));
   deck+=hot?motion('press',cap):cap;
 });
 deck+=project(21,rect(40,320,79,3,1.5,'#070709')+motion('on',rect(41,320,77,3,1.5,'#ff5e43')));
 return deck;
}

export function header(){
 const defs='<defs>'+
 gradient('surface',['#0d0e10','#191b1e','#0b0c0f'],'x2="1" y2=".35"')+
 gradient('body',['#282a2e','#101114','#111214','#27282c','#08080a'],'x2="1" y2="0"')+
 gradient('bevel',['#aaabad','#636569','#333437','#222326'])+
 gradient('shell',['#48494c','#303134','#212226'],'x2=".24" y2="1"')+
 gradient('keyWall',['#424348','#1a1a1d','#101114','#333438'],'x2="1" y2="0"')+
 gradient('key',['#525358','#393a3f','#2f3034'])+
 gradient('hot',['#ff6a4b','#fc4029','#eb301d'])+
 gradient('redWall',['#bf2812','#851908','#ae2712','#ed3922'],'x2="1" y2="0"')+
 gradient('rim',['#f1f0eb','#929294','#626366'])+
 gradient('dial',['#a2a3a6','#626469','#424348'],'x2=".6" y2="1"')+
 gradient('metal',['#4c4d50','#bcbcc0','#37383c','#131416','#46484b'],'x2="1" y2="0"')+
 light('warm','#ff462a',.29)+'<filter id="soft" x="-40%" y="-40%" width="180%" height="200%"><feGaussianBlur stdDeviation="15"/></filter><clipPath id="clip">'+frame(1000,283)+'</clipPath></defs>';
 const hardware=at(705,13,.625,pad());
 const art=defs+'<g clip-path="url(#clip)">'+frame(1000,283,'url(#surface)')+
 rect(521,2,541,381,0,'url(#warm)')+
 motion('float',hardware)+
 mark(39,27,.6,red)+title(81,48,'Wrakeeb',27)+
 title(32,138,'Ra Kib',96)+
 '<g class="big">'+text(39,185,'I build Windows and Android apps for my own setup.',22,'#dddddf')+'</g>'+
 '<g class="compact">'+text(38,188,'Windows & Android apps',40,white,600)+'</g>'+
 '<g class="big">'+rect(39,213,226,47,24,white)+text(60,244,'wrakeeb.my.id',22,'#101114',700)+arrow(223,226,21,'#101114')+'</g>'+
 '<g class="compact">'+text(41,247,'wrakeeb.my.id',36,'#ff7867',700)+arrow(314,220,31,'#ff7867')+'</g>'+'</g>';
 return panel('profile',1000,283,'Ra Kib · Wrakeeb. I build Windows and Android apps for my own setup. Visit my site.',art,`
 @keyframes levitate{0%,100%{transform:translateY(3px)}50%{transform:translateY(-8px)}}
 .float{animation:levitate 6s ease-in-out infinite}
 @keyframes meter{0%,100%{transform:scaleY(.3)}22%{transform:scaleY(1.18)}45%{transform:scaleY(.48)}70%{transform:scaleY(.95)}}
 .meter{transform-origin:0 64px;animation:meter 1.08s ease-in-out infinite}
 @keyframes turn{0%,100%{transform:rotate(-88deg)}27%,67%{transform:rotate(68deg)}85%{transform:rotate(-26deg)}}
 .dial{transform-origin:294px 63px;animation:turn 7s ease-in-out infinite}
 @keyframes tap{0%,35%,42%,64%,71%,100%{transform:translateY(0)}39%,68%{transform:translateY(13px)}}
 .press{animation:tap 7s ease-in-out infinite}
 @keyframes on{0%,37%,69%,100%{opacity:1}39%,67%{opacity:0}}
 @keyframes off{0%,37%,69%,100%{opacity:0}39%,67%{opacity:1}}
 .on{animation:on 7s infinite}.off{animation:off 7s infinite}`,
 '.compact{display:none}@media(max-width:540px){.compact{display:inline}.big{display:none}}');
}
export function menu(label){
 const art=rect(3,2,244,55,15,'#1d1e22')+icon(label,42,18,.98,'#ff6956')+text(80,38,label,23,white,600);
 return panel('go-'+label.toLowerCase(),250,59,'Jump to '+label,art,'',
 '@media(max-width:140px){text{font-size:34px;transform:translate(-27px,3px)}g{transform:translate(15px,17px)}}');
}
