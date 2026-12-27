import {monogram,morphCSS} from './monogram.mjs';
import {pairing,pairingCSS} from './demos.mjs';
import {panel,frame,text,title,arrow,mark,bySize,muted,at} from './ui.mjs';

export function header(){
  const site='wrakeeb.my.id';
  const body=frame(1000,180,'#13161b')+
    bySize(title(42,89,'Ra Kib',69)+text(45,139,site,24,muted,500)+arrow(212,119,22),
      title(39,85,'Ra Kib',79)+text(44,147,site,36,muted,500)+arrow(292,118,34))+
    monogram(747,34,.76);
  return panel('hello',1000,180,'Ra Kib · '+site,body,
    morphCSS,{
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
