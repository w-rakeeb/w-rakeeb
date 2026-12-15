// Weeks run Sunday to Saturday. A complete year can occupy 53 or 54 columns.
export const iso = d => d.toISOString().slice(0,10);
export function calendar(year, through, days) {
  const first = Date.UTC(year,0,1), offset = new Date(first).getUTCDay();
  const count = (Date.UTC(year+1,0,1)-first)/86400000;
  const values = new Map(days.map(d => [d.date,d.contributionCount]));
  const weeks = Array.from({length:Math.ceil((count+offset)/7)},()=>({sum:0,days:[]}));
  let active=0, total=0, peak=0;
  for(let i=0; i<count; i++) {
    const date = iso(new Date(first+86400000*i));
    const n = date>through ? null : values.get(date);
    if(n!==null && (!Number.isSafeInteger(n)||n<0)) throw Error('Missing or invalid day '+date);
    const week = weeks[Math.floor((i+offset)/7)];
    week.days.push({date,row:(i+offset)%7,n});
    week.sum+=n||0;
    if(n) active++;
    total+=n||0;
    peak=Math.max(peak,n||0);
  }
  return {weeks,year,active,total,peak};
}

export function draw({weeks,year,active,total,peak},animate=true) {
  const width=1280, base=241, step=22, left=(width-weeks.length*step)/2;
  const max=Math.max(1,...weeks.map(w=>w.sum));
  // Leave the counters clear even if January becomes the busiest month.
  const lift=Math.max(...weeks.slice(0,20).map(w=>w.sum?Math.round(169*Math.sqrt(w.sum/max))+7:0));
  const height=514+lift;
  const ink='#070709',paper='#fff4e9',red='#fa2924';
  const levels=['#262529','#882326','#d7302a','#ff6751','#ffdbc0'];
  const level=n=>n>=12?4:n>=6?3:n>=3?2:n>0?1:0;
  let seed=74821;
  const rand=n=>Math.floor(n*((seed=seed*16807%2147483647)/2147483647));
  const rect=(x,y,w,h,c='',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"${c?' fill="'+c+'"':''}${extra}/>`;
  const label=(x,y,s,size=24,color=paper,weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}">${s}</text>`;
  let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 ${height}" width="1280" height="${height}" role="img" aria-labelledby="title desc">
<title id="title">${year} · ${total} contributions on ${active} days</title>
<desc id="desc">Each tower represents a week. Beneath it, brighter windows indicate more contributions each day from Sunday to Saturday. The busiest day had ${peak}.</desc>
<style>
.small{display:none}
@media(max-width:580px){.large{display:none}.small{display:inline}}
text{font-family:Arial,Helvetica,sans-serif}
@keyframes clouds{to{transform:translateX(32px)}}
@keyframes light{0%,12%,100%{opacity:.05}5%{opacity:.96}}
@keyframes blink{0%,65%,100%{opacity:.35}72%,85%{opacity:1}}
@keyframes rise{from{transform:scaleY(.12)}to{transform:scaleY(1)}}
@media (prefers-reduced-motion:no-preference){
.cloud{animation:clouds 14s ease-in-out infinite alternate}
.beacon{animation:blink 4s infinite}
.shine{animation:light 9s ease-in-out infinite}
.tower{transform-origin:0 241px;animation:rise .85s cubic-bezier(.2,.78,.28,1) backwards}
}
</style>
<rect width="1280" height="${height}" fill="${ink}"/>
<defs><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="2" cy="2" r="1" fill="${ink}"/></pattern></defs>
<g transform="translate(0 ${lift})"><circle cx="695" cy="184" r="152" fill="${red}"/><circle cx="695" cy="184" r="151" fill="url(#dots)" opacity=".45"/>
<g class="cloud" fill="${ink}">
<path d="M412 104l227-5 -33 4 109 3 -284 3zM492 127l162-9 -10 4 62 2 -162 5zM750 79l165-12 4 14 -205 4zM710 152l235-13 -4 11 -277 7zM540 174l128-7 -12 4 52 3 -190 6z"/>
</g>`;
  // Distant silhouettes are scenery. Only the foreground towers encode totals.
  for(let layer=0;layer<2;layer++){
    let skyline='';
    for(let x=0;x<width;){
      const w=8+rand(21), h=rand(27)+Math.round((layer?41:78)*Math.exp(-(((x-694)/246)**2)));
      const y=base-h;
      skyline+=`M${x} ${base}v-${h}h${w}v${h}z`;
      if(rand(3)===0)skyline+=`M${x+4} ${y}v-${rand(28)+3}h2V${y}z`;
      x+=w;
    }
    out+=`<path fill="${layer?'#261013':'#591518'}" d="${skyline}"/>`;
  }
  out+=`<g stroke="${ink}" fill="none"><path d="M370 119Q520 216 600 104Q698 203 928 134M391 148Q514 225 600 129Q707 216 957 145" stroke-width="2"/><path d="M371 135Q522 227 600 111Q704 209 936 146"/><path d="M593 241l8-149M576 110l48 3M576 132l48 3" stroke-width="6"/><path d="M581 110v-9m11 10v-9m18 10v-9m10 10v-9m-39 29v-9m38 11v-9" stroke-width="4"/></g>`;
  out+=rect(0,base,width,514-base,ink);
  out+='</g><g class="large">';
  out+=label(50,106,total.toLocaleString('en-US'),88,paper,800);
  out+=label(54,149,`contributions in ${year}`,32,paper,600);
  out+=label(54,186,`${active} active ${active===1?'day':'days'}`,26,'#ff8b77');
  out+='</g><g class="small">'+label(46,90,total.toLocaleString('en-US'),99,paper,800)
    +label(49,143,'contributions in '+year,46,paper,600)+label(49,196,active+(active===1?' active day':' active days'),44,'#ff8b77')+'</g>';
  out+='<g transform="translate(0 '+lift+')">';
  const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  for(const [i,w] of weeks.entries()){
    const x=left+step*i;
    // Square root scale keeps quieter weeks legible alongside release spikes.
    if(w.sum){
      const h=Math.round(169*Math.sqrt(w.sum/max))+11,y=base-h;
      out+=`<g class="tower" style="animation-delay:${i*14}ms"><title>${w.days[0].date} · ${w.sum}</title>`;
      out+=rect(x-1,y,21,h,'#100b0c')+rect(x,y,19,2,red)+rect(x,y+2,2,h-2,'#9e211e');
      out+=rect(x+4,y-4,9,4,'#8d1716');
      if(h>69){
        out+=rect(x+7,y-20,2,16,'#92201c')+rect(x+6,y-22,4,4,'#ff6351',' class="beacon"');
      }
      let lights=['','',''];
      for(let j=6;j<h-3;j+=6)for(let k=0;k<3;k++){
        lights[rand(8)<2?2:rand(2)]+=`M${x+4+k*5} ${y+j}h3v3h-3z`;
      }
      for(const [k,path] of lights.entries())if(path) out+=`<path d="${path}" fill="${['#551a1b','#c32520','#ff8965'][k]}"/>`;
      out+='</g>';
    }
    let shimmer='';
    for(const {date,row,n} of w.days){
      const y=264+row*step;
      if(date.endsWith('-01')){
        const m=Number(date.slice(5,7))-1;
        out+='<g class="large">'+label(x,451,months[m],23,'#d5c9c6')+'</g>';
        if(m%2===0)out+='<g class="small">'+label(x,464,months[m],43,'#e5dcd9')+'</g>';
      }
      if(n===null)continue;
      out+=rect(x,y,18,18,levels[level(n)],' rx="3"');
      if(n)shimmer+=rect(x,y,18,18,paper,' rx="3"');
    }
    if(shimmer)out+=`<g opacity="0" class="shine" style="animation-delay:-${(9-i*.122).toFixed(3)}s">${shimmer}</g>`;
    out+='\n';
  }
  out+='<g class="large">'+label(53,493,'Tower height shows weekly activity',23,'#c7bdbc');
  out+=label(882,493,'Less',22,'#d5c9c6')+label(1174,493,'More',22,'#d5c9c6');
  levels.forEach((c,i)=>out+=rect(956+i*42,474,34,18,c,' rx="3"'));
  if(!animate) out=out.replace(/@keyframes clouds[\s\S]*?(?=<\/style>)/,'');
  return out+'</g></g></svg>\n';
}
