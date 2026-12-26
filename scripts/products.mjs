import {panel,at,group,rect,circle,path,stroke,text,title,gradient,light,repeat,motion,mic,arrow,icon,white,grey,red} from './ui.mjs';

const css=`.mini{display:none}@media(max-width:285px){.mini{display:inline}.wide{display:none}}`;
const groupSize=(wide,mini)=>'<g class="wide">'+wide+'</g><g class="mini">'+mini+'</g>';
function card(name,key,copy,platform,bg,art,styles,extra=''){
 const lines={
  pulse:['Mute your mic','from a controller.'],
  steam:['Two accounts,','one game library.'],
  sticky:['Pin paper notes','to your desktop.'],
  calls:['Plan calls and','wake-up routines.']
 }[key];
 const head=groupSize(
   title(25,53,name,33)+text(26,105,lines[0],21,'#ceced2')+text(26,134,lines[1],21,'#ceced2'),
   title(25,56,name,43)+text(26,107,platform,37,'#ceced2'))+arrow(438,30,22,'#dedee2');
 const scene=key==='calls'?art:
   key==='sticky'?at(198,-19,.64,art):
   key==='steam'?at(191,-4,.59,art):at(191,2,.60,art);
 const compact=scene+head;
 return panel(key,500,223,name+' · '+platform+'. '+copy,
   '<defs><clipPath id="box">'+rect(0,0,488,215,21,'white')+'</clipPath>'+extra+'</defs>'+
   group('translate(6 3)',rect(0,0,488,215,21,bg)+compact,'clip-path="url(#box)"'),styles,css);
}

function pulse(){
 const waves=repeat(43,i=>{
   const x=33+i*10;
   const h=12+Math.round((1+Math.sin(i*1.73))*(i%3?31:43));
   return motion('wave',rect(x,224-h/2,4.5,h,2.25,i%3===0?'#ff9d90':'#ff523f'),-(i*13%31)*.037);
 });
 const ring=repeat(3,i=>motion('ripple',circle(244,224,64,'none','stroke="#ff7966" stroke-width="2"'),-i*1.1,'opacity="0"'));
 const button=circle(244,224,70,'#231418','stroke="#80302c" stroke-width="2"')+
 circle(244,224,60,'url(#btn)')+mic(244,224,1.45,white)+
 motion('cross',stroke('M220 249L268 199','#ed4137',13)+stroke('M220 249L268 199',white,6),0,'opacity="0"');
 return card('PulseMute','pulse','Mute your mic from a controller.','Windows','#1c1518',
 rect(-40,80,560,300,0,'url(#glow)')+ring+motion('audio',waves)+motion('push',button),`
 @keyframes pulse{0%,100%{transform:scaleY(.21)}40%{transform:scaleY(1.16)}70%{transform:scaleY(.6)}}
 @keyframes hush{0%,52%,92%,100%{transform:scaleY(1)}57%,86%{transform:scaleY(.045)}}
 @keyframes cross{0%,54%,91%,100%{opacity:0}56%,88%{opacity:1}}
 @keyframes push{0%,50%,61%,84%,96%,100%{transform:scale(1)}55%,89%{transform:scale(.88)}}
 @keyframes ripple{0%{opacity:.6;transform:scale(.95)}85%,100%{opacity:0;transform:scale(1.7)}}
 .wave,.audio,.push,.ripple{transform-origin:244px 224px}
 .wave{animation:pulse 1.2s ease-in-out infinite}.audio{animation:hush 5.6s ease-in-out infinite}
 .cross{animation:cross 5.6s infinite}.push{animation:push 5.6s ease-in-out infinite}
 .ripple{animation:ripple 3.3s ease-out infinite}`,
 gradient('btn',['#ff674e','#e02f2a'])+light('glow','#d8241e',.3));
}

function dual(){
 function account(second){
   const shade=second?'#8d9cb6':'#84b9ff';
   const name=second?'Second Steam':'Main Steam';
   const row=rect(0,0,374,82,19,'#222939','stroke="#485268" stroke-width="1.4"')+
    circle(43,41,25,second?'#414753':'#194d8d')+
    circle(43,35,8,'#eff4ff')+path('M29 53C30 40 56 40 57 53Q43 65 29 53','#eff4ff')+
    text(85,49,name,23,white,600)+rect(293,27,57,30,15,'#3a4253')+
    motion('track',rect(293,27,57,30,15,shade),second?-2.4:0)+
    motion('thumb',circle(335,42,11,'white'),second?-2.4:0);
   return at(57,second?232:137,1,motion(second?'slide2':'slide1',row));
 }
 return card('Dual Steam','steam','Two accounts, one game library.','Windows','#131a27',
 rect(20,65,500,340,0,'url(#steam)')+account(false)+account(true),`
 @keyframes toggle{0%,30%,58%,100%{transform:translateX(0)}36%,52%{transform:translateX(-27px)}}
 @keyframes track{0%,30%,58%,100%{opacity:1}36%,52%{opacity:0}}
 @keyframes drift{0%,100%{transform:translateX(-9px)}50%{transform:translateX(9px)}}
 .slide1{animation:drift 6s ease-in-out infinite}.slide2{animation:drift 6s ease-in-out infinite reverse}
 .thumb{animation:toggle 7s ease-in-out infinite}.track{animation:track 7s ease-in-out infinite}`,light('steam','#2b67c8',.4));
}

function sticky(){
 const todo=(y,label,idx)=>{
  const delay=-idx*1.05;
  return rect(22,y-17,19,19,5,'none','stroke="#655120" stroke-width="2"')+
   text(55,y,label,21,'#312509',600)+
   motion('check',stroke('M25 '+(y-9)+'l5 6 13-16','#332912',3.3,'stroke-dasharray="31"'),delay)+
   motion('done',stroke('M53 '+(y-7)+'h'+[128,142,130][idx],'#755921',2.5,'stroke-dasharray="150"'),delay);
 };
 const stack=at(125,135,1,group('rotate(-12 125 120)',rect(-11,3,249,246,8,'#93b4ff'))+
 group('rotate(13 125 120)',rect(22,8,245,240,9,'#ffa796'))+
 group('rotate(-3 125 120)',motion('paper',rect(0,0,251,245,7,'url(#note)')+
 rect(19,18,10,10,5,'#b98213')+rect(36,18,10,10,5,'#b98213')+stroke('M207 23h22M218 12v22','#634508',3)+
 text(22,72,'Before release',26,'#322309',700)+todo(117,'Test hotkeys',2)+todo(154,'Check updates',1)+todo(187,'Publish build',0))));
 return card('StickyN','sticky','Pin paper notes to your desktop.','Windows','#1c1b17',
 rect(0,92,480,350,0,'url(#sunny)')+stack,`
 @keyframes write{0%,10%,96%,100%{stroke-dashoffset:31}20%,90%{stroke-dashoffset:0}}
 @keyframes strike{0%,20%,96%,100%{stroke-dashoffset:150}31%,90%{stroke-dashoffset:0}}
 @keyframes paper{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
 .paper{animation:paper 6s ease-in-out infinite}.check{animation:write 7s ease-in-out infinite}.done{animation:strike 7s ease-in-out infinite}`,
 gradient('note',['#ffe798','#f9ca53'])+light('sunny','#c1942e',.28));
}

function calls(){
 const dial=repeat(59,i=>group('rotate('+(-87+i*3)+' 295 310)',stroke('M295 148v'+(i%5?6:13),'#e3b59e',i%5?1.6:2.6,'opacity=".53"')));
 const art=rect(0,57,488,159,0,'url(#dawn)')+
  at(158,9,.70,dial+motion('sun',rect(117,94,356,308,0,'url(#sunlight)')+circle(295,229,60,'#ffcc94')))+
  path('M0 169Q73 149 200 177T359 166T488 139V216H0Z','#92594a')+
  motion('ridge',path('M-50 182Q77 161 201 188T404 181T560 158V220H-50Z','#613e3c'))+
  path('M0 188Q89 172 167 194T352 192T488 176V216H0Z','#392931')+
  at(12,35,.86,rect(256,64,147,54,27,'#201b21','stroke="#7a5c53" stroke-width="1.5"')+
  text(272,101,'07',27,'#ffdab9',700)+motion('tick',text(304,100,':',26,'#ffdab9',700))+text(314,101,'30',27,'#ffdab9',700)+text(351,100,'AM',17,'#fac08f',700));
 return card('Call Scheduler','calls','Plan calls and wake-up routines.','Android','#201b21',art,`
 @keyframes sun{0%,100%{transform:translateY(53px)}50%{transform:translateY(-32px)}}
 @keyframes ridge{0%,100%{transform:translateX(-25px)}50%{transform:translateX(21px)}}
 @keyframes tick{0%,45%,100%{opacity:1}55%,95%{opacity:.18}}
 .tick{animation:tick 2s linear infinite}.sun{animation:sun 9s ease-in-out infinite}.ridge{animation:ridge 9s ease-in-out infinite}`,
 gradient('dawn',['#201b21','#432d32','#ad6452'])+light('sunlight','#ffa058',.67));
}

export const showcase=()=>[pulse(),dual(),sticky(),calls()];
const symbols={
 'Mic Control':mic(0,0,.73,'#b4cefd'),
 'Running Services':icon('Activity',-17,-17,1.45,'#a7d9ce'),
 'Codex Presence':icon('Code',-17,-17,1.45,'#f7f7fc'),
 'Dual Spotify':stroke('M-14 -6Q0 -11 14 -5M-12 2Q0 -2 12 3M-9 10Q0 7 9 11','#83df99',3.4),
 'Dual Discord':rect(-15,-12,24,17,6,'#98a7ff')+rect(-7,-4,24,17,6,'#596bd6')+circle(1,4,2,white)+circle(9,4,2,white),
 'Brightness':circle(0,0,8,'#ffcd87')+repeat(8,i=>group('rotate('+i*45+')',stroke('M0 -13v-3','#ffcd87',2.5)))
};
export function shortcut(key,label,description){
 const symbol=symbols[label];
 const art=rect(5,3,323,62,13,'#191a1e')+
 groupSize(at(36,34,.86,symbol)+text(66,41,label,21,white,600)+arrow(291,25,17,grey),
 text(166,46,label,label.length>13?34:37,white,600,'middle'));
 return panel('app-'+key,333,68,description,art,'',css.replace('285px','205px'));
}
