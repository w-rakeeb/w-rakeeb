import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const read = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'));
const titles = read('titles'), symbols = read('octicons'), marks = read('marks');
export const paper='#f2f4f7', muted='#b7bec8', bg='#15191f';
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
export const rect = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
export const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const at = (x,y,k,body) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
// Only an explicit phase offset should override a demo's stylesheet.
export function motion(cls,body,delay,attrs=''){
  const phase=delay==null?'':' style="animation-delay:'+delay+'s"';
  return '<g class="'+cls+'"'+phase+' '+attrs+'>'+body+'</g>';
}
export const text = (x,y,s,size=21,c=paper,weight=400,anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;
export function title(x,y,s,size) {
  if(!titles[s]) throw Error('Missing title: '+s);
  return at(x,y,size/100,`<path fill="${paper}" d="${titles[s]}"/>`);
}
export function icon(name,x,y,size=20) {
  const {d,w}=symbols[name];
  return at(x,y,size/Math.max(w,16),`<g fill="${muted}">${d}</g>`);
}
export function mark(name,x,y,size) {
  const {dim,svg,png}=marks[name];
  if(svg)return at(x,y,size/dim,svg);
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/png;base64,${png}"/>`;
}
export const bySize = (large,small) => '<g class="wide">'+large+'</g><g class="compact">'+small+'</g>';
export const arrow = (x,y,size=20)=>icon('arrow-up-right',x,y,size);
export const frame = (w,h,c=bg) => rect(0,0,w,h,16,c);

const base='assets/readme/';
mkdirSync(base,{recursive:true});

// SVG media queries handle type at tablet widths. Phone artwork can change the
// aspect ratio as well, leaving room for larger text and a larger tap target.
export function panel(name,w,h,alt,art,animation='',phone=null) {
  const digest=createHash('sha256');
  function emit(id,height,body){
    const start=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.014em}.compact{display:none}@media(max-width:${Math.round(w*.57)}px){.compact{display:inline}.wide{display:none}}</style>
`;
    const end=body+'</svg>\n';
    const css=animation?'<style>@media(prefers-reduced-motion:no-preference){'+animation+'}</style>\n':'';
    const svg=start+css+end;
    if(/NaN|undefined|Infinity/.test(svg))throw Error('Invalid image '+id);
    writeFileSync(base+id+'.svg',svg);
    if(animation)writeFileSync(base+id+'-still.svg',start+end);
    digest.update(svg);
  }
  emit(name,h,art);
  if(phone)emit(name+'-phone',phone.height,phone.art);
  return {name,alt,hash:digest.digest('hex').slice(0,12),moving:!!animation,phone:!!phone};
}

export function link(asset,href,width=100){
  const stem='https://raw.githubusercontent.com/w-rakeeb/w-rakeeb/main/'+base+asset.name;
  const url=suffix=>stem+suffix+'.svg?v='+asset.hash;
  const source=(media,suffix)=>`<source media="${media}" srcset="${url(suffix)}">`;
  const mobile='(max-width: 480px)',reduce='(prefers-reduced-motion: reduce)';
  let sources='';
  if(asset.phone){
    if(asset.moving)sources+=source(mobile+' and '+reduce,'-phone-still');
    sources+=source(mobile,'-phone');
  }
  if(asset.moving)sources+=source(reduce,'-still');
  const img=`<img width="${width}%" src="${url('')}" alt="${esc(asset.alt)}">`;
  return `<a href="${esc(href)}"><picture>${sources}${img}</picture></a>`;
}
export const row=(...links)=>'<div>'+links.join('')+'</div>';
