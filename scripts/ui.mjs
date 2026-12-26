import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Static Manrope ExtraBold heading outlines. Dynamic type stays selectable in the SVG.
const titles=JSON.parse(readFileSync(new URL('./titles.json',import.meta.url),'utf8'));
export const ink='#111215',white='#f7f7f5',grey='#b5b7be',red='#ff503d';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export const group=(transform,body,attrs='')=>`<g transform="${transform}" ${attrs}>${body}</g>`;
export const rect=(x,y,w,h,r,c,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attrs}/>`;
export const circle=(x,y,r,c,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attrs}/>`;
export const path=(d,c,attrs='')=>`<path d="${d}" fill="${c}" ${attrs}/>`;
export const stroke=(d,c,w,attrs='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${attrs}`);
export const text=(x,y,s,size=22,c=white,weight=500,anchor='start',attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}" ${attrs}>${esc(s)}</text>`;
export const title=(x,y,s,size,c=white)=>group(`translate(${x} ${y}) scale(${size/100})`,path(titles[s],c));
export const gradient=(id,colors,axis='x2="0" y2="1"')=>`<linearGradient id="${id}" ${axis}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const light=(id,c,alpha)=>`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${alpha}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export const at=(x,y,k,body)=>group(`translate(${x} ${y}) scale(${k})`,body);
export const motion=(name,body,delay=0,extra='')=>`<g class="${name}" style="animation-delay:${delay}s" ${extra}>${body}</g>`;
export const arrow=(x,y,size=24,color=white)=>at(x,y,size/24,stroke('M4 20L20 4M5 4H20V19',color,2.3));
export const mark=(x,y,k,c)=>at(x,y,k,path('M0 1H9L16 21L24 1H32L40 21L47 1H56L44 34H36L28 15L20 34H12Z',c));
export const mic=(x,y,k,c)=>at(x,y,k,rect(-7,-20,14,25,7,c)+stroke('M-13 -5V-2A13 13 0 0 0 13 -2V-5M0 12V18M-6 18H6',c,3.5));
export const frame=(w,h,c=ink)=>rect(0,0,w,h,26,c);
export const iconPaths={
 Projects:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Activity:'M1 13h5l4-10 4 18 4-10 2 2h3',
 Code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
 Releases:'M3 4h10l9 9-9 9-10-10zM8 8h.5v.5H8z',
 download:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
 windows:'M2 3h8v8H2zM13 3h8v8h-8zM2 14h8v8H2zM13 14h8v8h-8z',
 phone:'M8 2h8a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3M10 18h4'
};
export const icon=(name,x,y,k=1,c=white)=>at(x,y,k,stroke(iconPaths[name],c,2));
// Keep a common inset on all rows, including the two- and three-column groups.
const contentWidth=90;
const base='assets/ui/';
mkdirSync(base,{recursive:true});
export function panel(name,w,h,alt,art,style='',css=''){
 const start=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">
<title>${esc(alt)}</title>
<style>text{font-family:Arial,Helvetica,sans-serif;font-variant-numeric:tabular-nums} ${css}</style>
`;
 const still=start+art+'</svg>\n';
 const animated=style?start+'<style>@media (prefers-reduced-motion:no-preference){'+style+'}</style>\n'+art+'</svg>\n':still;
 writeFileSync(base+name+'.svg',animated);
 if(style)writeFileSync(base+name+'-still.svg',still);
 const hash=createHash('sha256').update(animated).digest('hex').slice(0,12);
 return {name,alt,hash,moving:!!style};
}
export function link(asset,href,width=100,id=''){
 const url='https://raw.githubusercontent.com/w-rakeeb/w-rakeeb/main/'+base+asset.name;
 const source=asset.moving?`<source media="(prefers-reduced-motion: reduce)" srcset="${url}-still.svg?v=${asset.hash}">`:'';
 const share=+(width*contentWidth/100).toFixed(2);
 const target=id?`<a name="${id}"></a>`:'';
 return target+`<a href="${esc(href)}"><picture>${source}<img width="${share}%" src="${url}.svg?v=${asset.hash}" alt="${esc(asset.alt)}"></picture></a>`;
}
