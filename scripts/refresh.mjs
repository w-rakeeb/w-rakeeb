import {createHash} from 'node:crypto';
import {publicDays} from './public-days.mjs';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {calendar,draw,iso} from './skyline.mjs';

// The scheduled job uses GitHub's built-in repository token. Only request
// aggregate days and public, original repositories. Never fetch commit text.
const login='w-rakeeb';
const today=iso(new Date()), year=Number(today.slice(0,4));
const q=`query($after:String){
  user(login:"${login}"){
    repositories(privacy:PUBLIC,isFork:false,first:100,ownerAffiliations:OWNER,after:$after){
      pageInfo{hasNextPage endCursor}
      nodes{name isArchived isPrivate isFork primaryLanguage{name}
        latestRelease{tagName publishedAt isDraft isPrerelease}
      }
    }
  }
}`;
const repos=[];
let after=null;
do {
  const args=['api','graphql','-f','query='+q];
  if(after)args.push('-f','after='+after);
  const response=JSON.parse(execFileSync('gh',args,{encoding:'utf8'}));
  if(response.errors)throw Error('GitHub returned partial results');
  const {repositories}=response.data.user;
  repos.push(...repositories.nodes.filter(r=>!r.isArchived&&!r.isPrivate&&!r.isFork&&r.name!==login));
  after=repositories.pageInfo.hasNextPage?repositories.pageInfo.endCursor:null;
}while(after);
const url='https://github.com/users/'+login+'/contributions?from='+year+'-01-01&to='+today;
const html=execFileSync('curl',['-fsSL','--retry','3','--max-time','25','-H','Accept-Language: en-US',url],{encoding:'utf8',maxBuffer:3_000_000});
const chart=publicDays(html);
const stats=calendar(year,today,chart.days);
if(stats.total!==chart.totalContributions||!repos.length)throw Error('Incomplete GitHub snapshot');
const languages=new Map();
for(const repo of repos)if(repo.primaryLanguage){
  const lang=repo.primaryLanguage.name;
  languages.set(lang,(languages.get(lang)||0)+1);
}
const count=[...languages].sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'en'))
  .map(([name,n])=>`**${name}** (${n})`).join(' · ');
const titles={
  'call-scheduler-android':'Call Scheduler','dual-spotify':'Dual Spotify',
  'dual-discord':'Dual Discord','dual-steam':'Dual Steam','running-services':'Running Services',
  'mic-control-android':'Mic Control','wrakeeb-launcher':'Wrakeeb Launcher',
  'brightness-control':'Brightness Control','vencord-auto-repair':'Vencord Auto Repair',
  'Codex-Discord-Rich-Presence':'Codex Discord Rich Presence'
};
const releases=repos.filter(({latestRelease:r})=>r&&r.publishedAt&&!r.isDraft&&!r.isPrerelease)
 .sort((a,b)=>b.latestRelease.publishedAt.localeCompare(a.latestRelease.publishedAt)).slice(0,3)
 .map(({name,latestRelease:r})=>{
   const date=new Date(r.publishedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
   const tag=r.tagName.replace(/[^a-zA-Z0-9._+/-]/g,'').slice(0,42);
   return `- [**${titles[name]||name}** ${tag}](https://github.com/${login}/${name}/releases/tag/${encodeURIComponent(r.tagName).replaceAll('(','%28').replaceAll(')','%29')}) · ${date}`;
 }).join('\n');
if(!releases||!count)throw Error('No releases or languages returned');
const readme=readFileSync('README.md','utf8');
const svg=draw(stats);
const version=createHash('sha256').update(svg).digest('hex').slice(0,12);
const base=`https://raw.githubusercontent.com/${login}/${login}/main/assets`;
const blocks={
 calendar:`<a href="https://github.com/${login}?tab=overview&amp;from=${year}-01-01&amp;to=${today}">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="${base}/still.svg?v=${version}">
    <img src="${base}/year.svg?v=${version}" alt="${year} GitHub activity. ${stats.total} contributions across ${stats.active} days. Each tower represents one week.">
  </picture>
</a>`,
 languages:`Primary languages across ${[...languages.values()].reduce((sum,n)=>sum+n,0)} public projects, excluding forks and projects GitHub couldn’t classify.\n\n${count}`,
 releases
};
let updated=readme;
for(const [key,body] of Object.entries(blocks)){
 const start='<!-- '+key+' -->', end='<!-- /'+key+' -->';
 if(updated.split(start).length!==2||updated.split(end).length!==2||updated.indexOf(start)>updated.indexOf(end))throw Error('Invalid README block '+key);
 updated=updated.slice(0,updated.indexOf(start)+start.length)+'\n'+body+'\n'+updated.slice(updated.indexOf(end));
}
writeFileSync('assets/year.svg',svg);
writeFileSync('assets/still.svg',draw(stats,false));
writeFileSync('README.md',updated);
console.log(year,stats.total,'contributions,',stats.active,'active days,',repos.length,'projects');
