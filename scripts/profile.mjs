import {panel,frame,text,title,arrow,mark,rect,motion,bySize,paper,muted,at} from './ui.mjs';

// Rebuild the Wrakeeb W from the same little squares as the calendar.
function monogram(x=677,y=45,k=1){
  const columns=[];
  for(let col=0;col<25;col++){
    let squares='';
    for(let row=0;row<15;row++){
      const x=Math.min(col,24-col);
      const outer=Math.round(row*.375),inner=Math.round(12-row*.38);
      if(!(x>=outer && x<=outer+3) && Math.abs(x-inner)>1)continue;
      squares+=rect(col*10,row*10,8.1,8.1,1.9,'#ff7365');
    }
    columns.push(motion('ink',squares,col*.095));
  }
  return at(x,y,k,columns.join(''));
}

export function header(){
  const line='I play games and tinker with my setup.';
  const site='wrakeeb.my.id';
  const body=frame(1000,238,'#13161b')+
    bySize(title(42,94,'Ra Kib',71)+text(46,146,line,26,paper)+
      text(46,196,site,22,muted,500)+arrow(199,177,21),
      title(39,88,'Ra Kib',80)+text(44,148,line,34,paper,500)+
      text(44,205,site,35,muted,500)+arrow(288,177,33))+
    monogram();
  return panel('hello',1000,238,'Ra Kib · '+line+' '+site,body,`
    @keyframes ink {0%,22%,100%{opacity:1}11%{opacity:.52}}
    .ink{animation:ink 10s ease-in-out infinite}`,{
      height:300,
      art:frame(1000,300,'#13161b')+title(40,110,'Ra Kib',96)+
        text(46,183,site,43,muted,500)+arrow(343,148,39)+monogram(714,43,.9)+
        text(45,257,line,46,paper)
    });
}

export function nectarLink(commits){
  const label=commits==null?'My commits':commits+(commits===1?' commit':' commits');
  const row=frame(1000,104)+
    bySize(mark('nectar',42,28,48)+title(109,63,'NectarLink',32)+
      text(908,61,label,24,muted,500,'end')+arrow(929,38,28),
      mark('nectar',34,21,62)+title(114,68,'NectarLink',46)+
      text(895,66,label,39,muted,500,'end')+arrow(921,32,39));
  return panel('nectar',1000,122,'NectarLink · '+label,at(0,18,1,row),'',{
    height:160,
    art:at(0,18,1,frame(1000,142)+mark('nectar',34,34,74)+title(130,89,'NectarLink',51)+
      text(890,87,label,45,muted,500,'end')+arrow(911,49,45))
  });
}
