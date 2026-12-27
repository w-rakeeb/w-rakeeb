import {at,rect} from './ui.mjs';

// Both letters occupy 180 sites on the same 25 by 15 grid. Every pixel
// moves to a unique destination, so no extra pixels fade in or disappear.
const letterR=[
  '#############.....',
  '###############...',
  '################..',
  '#####......######.',
  '#####.......#####.',
  '#####.......#####.',
  '#####......######.',
  '################..',
  '###############...',
  '#############.....',
  '#####....#####....',
  '#####.....#####...',
  '#####......#####..',
  '#####.......#####.',
  '#####........#####'
];

function destinations(w){
  const target=letterR.flatMap((line,y)=>Array.from(line,(c,x)=>c==='#'?{x:x+4,y}:null).filter(Boolean));
  if(target.length!==w.length)throw Error('Letter pixel counts differ');
  target.sort((a,b)=>a.x-b.x||a.y-b.y);
  // Swap paired endpoints only when the total squared travel decreases.
  // This keeps nearby pixels together through both directions of the loop.
  let changed;
  do{
    changed=false;
    for(let i=0;i<w.length;i++)for(let j=i+1;j<w.length;j++){
      const dx=w[i].x-w[j].x,dy=w[i].y-w[j].y;
      if(dx*(target[i].x-target[j].x)+dy*(target[i].y-target[j].y)<0){
        [target[i],target[j]]=[target[j],target[i]];
        changed=true;
      }
    }
  }while(changed);
  return target;
}

export function monogram(x,y,k){
  let field='',pixels='';
  const w=[];
  for(let col=-24;col<30;col++){
    for(let row=0;row<15;row++){
      const d=Math.min(col,24-col),outer=Math.round(row*.375),inner=Math.round(12-row*.38);
      if((d>=outer&&d<=outer+3)||Math.abs(d-inner)<=1){
        w.push({x:col,y:row,color:['#ff8475','#ff7365','#f8665b','#df554c'][Math.abs(d-outer)%4]});
      }else{
        const strength=Math.min(1,(col+25)/23,(31-col)/4)*Math.min(1,(row+1)/4,(15-row)/4);
        const grain=((col+29)*47+row*31+row*(col+34)*11)%17;
        if(grain>strength*18)continue;
        const edge=Math.round(2+strength*3.5);
        field+=rect(col*10+(8-edge)/2,row*10+(8-edge)/2,edge,edge,1,grain<3?'#332628':'#20242a');
      }
    }
  }
  const targets=destinations(w);
  for(const [i,p] of w.entries()){
    const q=targets[i];
    const vars='--dx:'+10*(q.x-p.x)+'px;--dy:'+10*(q.y-p.y)+'px;animation-delay:'+
      (p.x*.014+p.y*.006).toFixed(3)+'s';
    pixels+='<g class="pixel" style="'+vars+'">'+rect(10*p.x,10*p.y,8.1,8.1,1.9,p.color)+'</g>';
  }
  return at(x,y,k,field+pixels);
}

export const morphCSS=`
  @keyframes initials{
    0%,20%,70%,100%{transform:translate(0,0)}
    32%,58%{transform:translate(var(--dx),var(--dy))}
  }
  .pixel{animation:initials 8s cubic-bezier(.65,0,.22,1) infinite}`;
