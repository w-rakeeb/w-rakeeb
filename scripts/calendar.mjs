// Weeks run Sunday to Saturday. A complete year can occupy 53 or 54 columns.
export const iso = d => d.toISOString().slice(0,10);
// GitHub can already show commits from the next local day before midnight UTC.
const localDate=new Intl.DateTimeFormat('en-CA',{
  timeZone:'Asia/Dhaka',year:'numeric',month:'2-digit',day:'2-digit'
});
export const profileDay = date => localDate.format(date);

export function calendar(year, through, days) {
  const first = Date.UTC(year,0,1), offset = new Date(first).getUTCDay();
  const count = (Date.UTC(year+1,0,1)-first)/86400000;
  const values = new Map(days.map(d => [d.date,d.contributionCount]));
  const weeks = Array.from({length:Math.ceil((count+offset)/7)},()=>({sum:0,days:[]}));
  let active=0, total=0, peak=0, run=0, longest=0;
  for(let i=0; i<count; i++) {
    const date = iso(new Date(first+86400000*i));
    const n = date>through ? null : values.get(date);
    if(n!==null && (!Number.isSafeInteger(n)||n<0)) throw Error('Missing or invalid day '+date);
    const week = weeks[Math.floor((i+offset)/7)];
    week.days.push({date,row:(i+offset)%7,n});
    week.sum+=n||0;
    if(n) active++;
    run=n?run+1:0;
    longest=Math.max(longest,run);
    total+=n||0;
    peak=Math.max(peak,n||0);
  }
  return {weeks,year,active,total,peak,longest};
}
