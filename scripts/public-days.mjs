// Read the same calendar a signed-out visitor sees. The authenticated
// contributions API can assign some contributions to neighbouring days.
export function publicDays(html) {
  const total=html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\b/i);
  if(!total) throw Error('Missing GitHub calendar total');
  const counts=new Map();
  for(const [tag,n] of html.matchAll(/<tool-tip\b[^>]*>\s*(No|[\d,]+) contributions?\b/gi)){
    const id=tag.match(/\bfor="([^"]+)"/)?.[1];
    if(id)counts.set(id,n.toLowerCase()==='no'?0:Number(n.replaceAll(',','')));
  }
  const days=[];
  for(const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/gi)){
    const date=cell.match(/\bdata-date="(\d{4}-\d\d-\d\d)"/)?.[1];
    const id=cell.match(/\sid="([^"]+)"/)?.[1];
    if(date)days.push({date,contributionCount:counts.get(id)});
  }
  return {days,totalContributions:Number(total[1].replaceAll(',',''))};
}
