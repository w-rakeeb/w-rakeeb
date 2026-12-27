import {at, rect, motion} from './ui.mjs';

// The three release marks sit on separate cards, behind a hinged front cover.
// Art is drawn open so the projects remain visible without motion.
export function folder(tiles){
  const back=`<defs>
    <clipPath id="inside"><rect width="128" height="82"/></clipPath>
    <linearGradient id="cover" x1="0" y1="0" x2=".25" y2="1">
      <stop stop-color="#ff9c83"/><stop offset=".5" stop-color="#f87661"/><stop offset="1" stop-color="#ce5147"/>
    </linearGradient>
    <linearGradient id="paper" x1="0" y1="0" x2=".2" y2="1">
      <stop stop-color="#39414e"/><stop offset="1" stop-color="#181e27"/>
    </linearGradient>
  </defs>
  <path d="M8 83V31Q8 24 15 24H44Q48 24 52 28L57 33H113Q120 33 120 40V83Q120 93 110 93H18Q8 93 8 83Z" fill="#934136" stroke="#ef806a" stroke-width="2"/>
  <path d="M12 45Q12 39 18 39H110Q116 39 116 45V83H12Z" fill="#472c30"/>`;
  function card(i){
    if(!tiles[i])return '';
    const paper=`<rect x="-19" y="0" width="38" height="59" rx="6" fill="url(#paper)" stroke="#8896a9" stroke-width="1.6"/>`+
      at(-13,5,.65,tiles[i])+rect(-12,36,23,2.6,1.3,'#8391a2')+rect(-12,42,15,2.6,1.3,'#536070');
    const x=[64,29,99][i], y=[6,17,17][i], angle=[0,-11,11][i];
    return at(x,y,1,`<g transform="rotate(${angle} 0 30)">`+motion('repo'+i,paper)+'</g>');
  }
  const cover=`<path d="M9 84L3 45Q2 39 9 39H119Q126 39 125 46L119 84Q118 93 109 93H19Q10 93 9 84Z" fill="url(#cover)"/>
    <path d="M4 47Q3 40 10 40H118Q125 40 124 47" fill="none" stroke="#ffb299" stroke-width="2.2"/>
    <path d="M18 91H110" stroke="#9e423e" stroke-width="2" stroke-linecap="round"/>`;
  const pocket=motion('flap',cover,null,'transform="translate(0 42.78) scale(1 .54)"');
  const seam=rect(50,75,28,4,2,'#b94c41')+rect(51,79,26,1,0.5,'#ff9f82');
  return back+'<g clip-path="url(#inside)">'+card(1)+card(2)+card(0)+'</g>'+pocket+seam;
}

export const folderCSS=`
  .repo0,.repo1,.repo2,.flap{animation:8s cubic-bezier(.44,0,.18,1) infinite}
  @keyframes leftFile{0%,14%,84%,100%{transform:translate(18px,27px) rotate(11deg)}32%,68%{transform:translate(0,0) rotate(0)}}
  @keyframes rightFile{0%,18%,80%,100%{transform:translate(-18px,27px) rotate(-11deg)}36%,64%{transform:translate(0,0) rotate(0)}}
  @keyframes topFile{0%,22%,76%,100%{transform:translateY(36px)}40%,60%{transform:translateY(0)}}
  @keyframes openFolder{0%,7%,92%,100%{transform:translateY(0) scaleY(1)}25%,74%{transform:translateY(42.78px) scaleY(.54)}}
  .repo1{animation-name:leftFile}.repo2{animation-name:rightFile}
  .repo0{animation-name:topFile}.flap{animation-name:openFolder}`;
