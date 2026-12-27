import {pairing,pairingCSS} from './demos.mjs';
import {panel,frame,text,title,arrow,mark,rect,motion,bySize,muted,at} from './ui.mjs';

// The pixels share their spacing with the calendar. A sparse graphite field
// picks up the same wave as the mark, keeping the name clear on the left.
function monogram(x,y,k){
  const columns=[];
  for(let col=-24;col<30;col++){
    let squares='';
    for(let row=0;row<15;row++){
      const d=Math.min(col,24-col),outer=Math.round(row*.375),inner=Math.round(12-row*.38);
      const active=(d>=outer&&d<=outer+3)||Math.abs(d-inner)<=1;
      if(active){
        squares+=rect(col*10,row*10,8.1,8.1,1.9, ['#ff8475','#ff7365','#f8665b','#df554c'][Math.abs(d-outer)%4]);
      }else{
        const strength=Math.min(1,(col+25)/23,(31-col)/4)*Math.min(1,(row+1)/4,(15-row)/4);
        const grain=((col+29)*47+row*31+row*(col+34)*11)%17;
        if(grain>strength*18)continue;
        const edge=Math.round(2+strength*3.5);
        squares+=rect(col*10+(8-edge)/2,row*10+(8-edge)/2,edge,edge,1,grain<3?'#332628':'#20242a');
      }
    }
    columns.push(motion('ink',squares,+((col+24)*.062-1.7).toFixed(3)));
  }
  return at(x,y,k,columns.join(''));
}

export function header(){
  const site='wrakeeb.my.id';
  const body=frame(1000,180,'#13161b')+
    bySize(title(42,89,'Ra Kib',69)+text(45,139,site,24,muted,500)+arrow(212,119,22),
      title(39,85,'Ra Kib',79)+text(44,147,site,36,muted,500)+arrow(292,118,34))+
    monogram(747,34,.76);
  return panel('hello',1000,180,'Ra Kib · '+site,body,
    '@keyframes ink{0%,17%,100%{transform:translateY(0);opacity:1}6%{transform:translateY(-3px);opacity:.58}10%{transform:translateY(1px);opacity:1}}.ink{animation:ink 9s ease-in-out infinite}',{
      height:224,
      art:frame(1000,224,'#13161b')+title(40,104,'Ra Kib',94)+
        text(46,179,site,44,muted,500)+arrow(346,144,40)+monogram(716,45,.9)
    });
}

export function nectarLink(commits){
  const label=commits==null?'My commits':commits+(commits===1?' commit':' commits');
  const row=frame(1000,104)+at(386,16,1,pairing())+
    bySize(mark('nectar',42,28,48)+title(109,63,'NectarLink',32)+
      text(908,61,label,24,muted,500,'end')+arrow(929,38,28),
      mark('nectar',34,21,62)+title(114,68,'NectarLink',46)+
      text(895,66,label,39,muted,500,'end')+arrow(921,32,39));
  return panel('nectar',1000,122,'NectarLink · '+label,at(0,18,1,row),pairingCSS,{
    height:160,
    art:at(0,18,1,frame(1000,142)+at(420,29,1.16,pairing(true))+
      mark('nectar',34,34,74)+title(130,89,'NectarLink',51)+
      text(890,87,label,45,muted,500,'end')+arrow(911,49,45))
  });
}
