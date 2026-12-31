/* Descriptive recurrence estimator, not a validated clinical prediction model. */
'use strict';
const CYCLE_NATURAL='Natural period start', CYCLE_PACK='Standard 28-day pill pack start', CYCLE_UNKNOWN='Uncertain / changed regimen';
const dateNumber=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;const n=Date.parse(s+'T00:00:00Z')/86400000;return Number.isFinite(n)&&new Date(n*86400000).toISOString().slice(0,10)===s?n:NaN};
const dateString=n=>new Date(n*86400000).toISOString().slice(0,10);
const median=a=>{let s=[...a].sort((a,b)=>a-b);return s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2};
function cycleEstimate(anchors,flares,current){
 const now=dateNumber(current);
 const a=anchors.map(x=>({...x,n:dateNumber(x.date)})).filter(x=>Number.isFinite(x.n)&&x.n<=now).sort((x,y)=>x.n-y.n);
 const empty=(message,extra={})=>({status:'insufficient',message,mode:a.at(-1)?.mode||'',count:0,...extra});
 if(!a.length)return empty('Add a fictional period start or pill-pack start to begin.');
 const last=a.at(-1);
 if(![CYCLE_NATURAL,CYCLE_PACK].includes(last.mode)||last.schedule!=='Unchanged / reliable')return empty('Cycle or pill schedule is uncertain. Timing estimates are paused.');
 // Use only the most recent uninterrupted segment with matching regimen.
 const seq=[];for(let i=a.length-1;i>=0;i--){if(a[i].mode!==last.mode||a[i].schedule!=='Unchanged / reliable')break;if(seq[0]?.n===a[i].n)continue;seq.unshift(a[i]);}
 if(seq.length<3)return empty('At least 3 start dates in the same, unchanged regimen are needed.',{anchors:seq.length});
 const lengths=seq.slice(1).map((x,i)=>x.n-seq[i].n);
 const recentLengths=lengths.slice(-4);
 const length=last.mode===CYCLE_PACK?28:Math.round(median(recentLengths));
 if(recentLengths.some(x=>last.mode===CYCLE_PACK?x!==28:x<21||x>35)||Math.max(...recentLengths)-Math.min(...recentLengths)>7)return empty('Recorded intervals are variable or missing; no future window is estimated.',{anchors:seq.length});
 if(now-last.n>=length)return empty('A new start date is due or overdue. Confirm the latest start before estimating.',{anchors:seq.length});
 // Use first explicitly recorded flare onset per completed interval. Absence of a log is unknown, not absence of acne.
 const offsets=[];
 for(let i=0;i<seq.length-1;i++){
  const start=seq[i].n,end=seq[i+1].n;
  if(end-start<21||end-start>35||(last.mode===CYCLE_PACK&&end-start!==28))continue;
  const match=flares.filter(f=>f.event==='New chin flare').map(f=>dateNumber(f.date)).filter(n=>n>=start&&n<end).sort((a,b)=>a-b);
  if(match.length)offsets.push(match[0]-start);
 }
 const recentOffsets=offsets.slice(-6);
 if(recentOffsets.length<2)return empty('Add actual flare-onset dates from at least 2 completed cycles or packs. Unlogged days are unknown.',{anchors:seq.length,count:recentOffsets.length});
 if(Math.max(...recentOffsets)-Math.min(...recentOffsets)>7)return empty('The flare dates are too dispersed to suggest a useful recurring window.',{anchors:seq.length,count:recentOffsets.length});
 const padding=2+(last.mode===CYCLE_NATURAL?Math.ceil((Math.max(...recentLengths)-Math.min(...recentLengths))/2):0);
 const lo=Math.max(0,Math.min(...recentOffsets)-padding),hi=Math.min(length-1,Math.max(...recentOffsets)+padding);
 const base=now>last.n+hi?last.n+length:last.n;
 return {status:'window',mode:last.mode,count:recentOffsets.length,anchors:seq.length,day:now-last.n+1,length,start:dateString(base+lo),end:dateString(base+hi),offsets:recentOffsets.map(n=>n+1),projected:base!==last.n,message:'Illustrative recurrence window from recorded onsets; not a probability or medical prediction.'};
}
if(typeof module!=='undefined')module.exports={cycleEstimate,dateNumber,dateString,CYCLE_NATURAL,CYCLE_PACK,CYCLE_UNKNOWN};
