// Each glyph is seven rows of five bits, most significant pixel first.
export const letters={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31]
}
// Largest remainders keep the visual grid and legend at exactly 100%.
export function shares(bytes){
 const sorted=Object.entries(bytes).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]);if(!sorted.length)return []
 const sum=rows=>rows.reduce((a,[,n])=>a+n,0),total=sum(sorted)
 if(sorted.length>6)sorted.splice(5,Infinity,['Other',sum(sorted.slice(5))])
 const rows=sorted.map(([key,n])=>[key,Math.floor(n*100/total),n*100/total%1])
 for(const row of [...rows].sort((a,b)=>b[2]-a[2]).slice(0,100-sum(rows)))row[1]++
 return rows.filter(([,n])=>n).map(([key,n])=>[key,n])
}
export function streaks(days){
 let best=[],current=[]
 for(const day of days){
  if(day.contributionCount){current.push(day);if(current.length>best.length)best=[...current]}
  else if(day!==days.at(-1))current=[] // today is still open
 }
 return {best,current}
}
export function sample(){
 const calendar={weeks:[],totalContributions:0}
 for(let i=0;i<365;i++){
  const d=new Date(Date.UTC(2025,0,1+i)),count=(17*i*i+23*i+11)%41%9
  if(!i||!d.getUTCDay())calendar.weeks.push({contributionDays:[]})
  calendar.weeks.at(-1).contributionDays.push({date:d.toISOString().slice(0,10),contributionCount:count,contributionLevel:['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'][Math.ceil(count/2)]})
  calendar.totalContributions+=count
 }
 return {calendar,commits:527,prs:23,issues:12,stars:37,repos:9,followers:18,languages:{JavaScript:38,HTML:28,CSS:19,PHP:15}}
}
