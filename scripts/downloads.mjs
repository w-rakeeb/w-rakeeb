// Only count packages. A download can be a repeat or an automatic update.
export function isAppFile(name){
  if(!/\.(exe|msi|msix|msixbundle|apk|dmg|pkg|appimage|deb|rpm|zip|7z)$/i.test(name))return false;
  return !/(?:^|[-_. ])(?:src|source|symbols?|pdb|debug|demo|samples?|checksums?|sdk|docs?|licenses?|test|tests|assets|icons|screenshots?|metadata)(?:[-_. ]|$)/i.test(name);
}

export function downloads(repos){
  let total=0;
  const byProject=[];
  for(const project of repos){
    if(project.isArchived||project.isPrivate||project.isFork)continue;
    const releases=project.releases;
    if(!releases||releases.nodes.length!==releases.totalCount)throw Error('Incomplete releases for '+project.name);
    let count=0,latest=null;
    for(const release of releases.nodes){
      if(release.isDraft||!release.publishedAt)continue;
      const files=release.releaseAssets;
      if(!files||files.nodes.length!==files.totalCount)throw Error('Incomplete assets for '+project.name);
      let value=0,packages=0;
      for(const file of files.nodes){
        if(!isAppFile(file.name))continue;
        if(!Number.isSafeInteger(file.downloadCount)||file.downloadCount<0)throw Error('Invalid download count');
        packages++;
        value+=file.downloadCount;
      }
      count+=value;
      if(project.latestRelease?.tagName===release.tagName&&packages)latest=value;
    }
    byProject.push({name:project.name,count,latest});
    total+=count;
  }
  byProject.sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'en'));
  return {total,byProject};
}
