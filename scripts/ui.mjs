import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = name => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'));
const titles = read('titles'), symbols = read('octicons'), marks = read('marks');
export const paper = '#f2f4f7', muted = '#b1b8c2', quiet = '#919aa7', bg = '#15191f';
export const accent = '#ff806d', honey = '#ffbd71';
export const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
export const rect = (x,y,w,h,r,c,attrs='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attrs}/>`;
export const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const at = (x,y,k,body) => `<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`;
export const motion = (cls,body,delay=0,attrs='') => `<g class="${cls}" style="animation-delay:${delay}s" ${attrs}>${body}</g>`;
export const text = (x,y,s,size=21,c=paper,weight=400,anchor='start',attrs='') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}" ${attrs}>${esc(s)}</text>`;
export function title(x,y,s,size,c=paper) {
  if(!titles[s]) throw Error('Missing title: '+s);
  return at(x,y,size/100,`<path fill="${c}" d="${titles[s]}"/>`);
}
export function icon(name,x,y,size=20,color=muted) {
  const {d,w}=symbols[name];
  return at(x,y,size/Math.max(w,16),`<g fill="${color}">${d}</g>`);
}
export function mark(name,x,y,size) {
  const {dim,svg,png}=marks[name];
  if(svg) return at(x,y,size/dim,svg);
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/png;base64,${png}"/>`;
}
export const bySize = (large,small) => '<g class="wide">'+large+'</g><g class="compact">'+small+'</g>';
export const arrow = (x,y,size=20,c=muted)=>icon('arrow-up-right',x,y,size,c);
export const frame = (w,h,c=bg) => rect(0,0,w,h,13,c);
// Adjacent linked images share a surface with square inner edges.
export function strip(w,h,pos,c=bg) {
  return frame(w,h,c)+(pos==='first'?'':rect(0,0,16,h,0,c))+(pos==='last'?'':rect(w-16,0,16,h,0,c));
}
const base='assets/portfolio/';
mkdirSync(base,{recursive:true});
export function panel(name,w,h,alt,art,animation='') {
  const start=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.018em}.compact{display:none}@media(max-width:${Math.round(w*.57)}px){.compact{display:inline}.wide{display:none}}</style>
`;
  const still=start+art+'</svg>\n';
  const animated=animation?start+'<style>@media(prefers-reduced-motion:no-preference){'+animation+'}</style>\n'+art+'</svg>\n':still;
  if(/NaN|undefined|Infinity/.test(animated)) throw Error('Invalid panel '+name);
  writeFileSync(base+name+'.svg',animated);
  if(animation)writeFileSync(base+name+'-still.svg',still);
  const hash=createHash('sha256').update(animated).digest('hex').slice(0,12);
  return {name,alt,hash,moving:!!animation};
}
export function link(asset,href,width=100) {
  const url='https://raw.githubusercontent.com/w-rakeeb/w-rakeeb/main/'+base+asset.name;
  const source=asset.moving?`<source media="(prefers-reduced-motion: reduce)" srcset="${url}-still.svg?v=${asset.hash}">`:'';
  const img=`<img width="${width}%" src="${url}.svg?v=${asset.hash}" alt="${esc(asset.alt)}">`;
  return `<a href="${esc(href)}"><picture>${source}${img}</picture></a>`;
}
export function row(id,...links) {
  return '<div'+(id?' id="'+id+'"':'')+'>'+links.join('')+'</div>';
}
