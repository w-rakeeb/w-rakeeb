import {panel,frame,at,rect,dot,text,title,repeat,motion,mark,bySize,paper,muted,bg} from './ui.mjs';

// One detail per app. The entire half-row opens the corresponding repository.
function app(key,name,caption,short,detail,animation,right=false){
  const surface=rect(0,0,489,172,16,bg);
  const copy=bySize(mark(key,40,35,48)+title(105,71,name,31)+text(42,128,caption,23,muted),
    mark(key,30,29,54)+title(100,70,name,40)+text(32,134,short,36,muted,500));
  const art=at(right?11:0,18,1,surface+copy+
    bySize(at(358,34,1,detail),at(373,38,.88,detail)));
  return panel(key,500,190,name+' · '+caption,art,animation,{
    height:276,
    art:at(right?11:0,18,1,frame(489,258)+mark(key,33,30,73)+at(344,45,1.06,detail)+
      title(34,173,name,51)+text(35,227,short,42,muted))
  });
}

export function pulse(){
  const wave=repeat(13,i=>{
    const h=[7,12,23,10,31,45,16,26,33,9,14,19,7][i];
    return motion('level',rect(i*7,25-h/2,4.3,h,2,'#ff8e82'),-((i*7)%23)/10);
  });
  return app('pulse','PulseMute','A mute button on my controller.','Mute via gamepad',wave,`
    @keyframes level{0%,100%{transform:scaleY(.49)}38%{transform:scaleY(1)}78%{transform:scaleY(.72)}}
    .level{transform-origin:0 25px;animation:level 2.5s ease-in-out infinite}`);
}

export function dual(){
  const toggle=at(24,7,1,rect(0,0,65,36,18,'#343941')+
    motion('switch',rect(0,0,65,36,18,'#496da5'))+
    motion('knob',dot(47,18,13,paper)));
  return app('dual','Dual Steam','Two Steam accounts on one PC.','Two accounts',toggle,`
    @keyframes knob{0%,57%,86%,100%{transform:translateX(0)}61%,82%{transform:translateX(-29px)}}
    @keyframes switch{0%,57%,86%,100%{opacity:1}61%,82%{opacity:0}}
    .knob{animation:knob 11s ease-in-out infinite}.switch{animation:switch 11s ease-in-out infinite}`,true);
}
