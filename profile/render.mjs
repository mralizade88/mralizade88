import fs from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {sample,streaks,shares,letters} from './util.mjs'
const read=p=>JSON.parse(fs.readFileSync('profile/'+p))
const c=read('config.json'), live=fs.existsSync('profile/data/github.json')&&read('data/github.json')
const demo=live.username!==c.username, data=demo?sample():live
const dir='profile/cards/'
fs.mkdirSync(dir,{recursive:true})
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const [left,top,width]=c.crop
const pixels=await sharp('profile/'+c.photo).extract({left,top,width,height:width}).resize(40,40).ensureAlpha().raw().toBuffer()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const range=n=>Array.from({length:n},(_,i)=>i)
const hash=s=>createHash('sha1').update(s).digest('hex').slice(0,7)
const rows=[],files=new Set(),fonts=new Map()
let bg,border,ink,muted,q,accent,body,chars
function rect(x,y,w,h,color,r=2,delay=null,effect='pop'){
 body+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"${delay===null?'':anim(delay,effect)}/>`
}
const anim=(ms,e='pop')=>` class="${e}" style="animation-delay:${Math.round(ms)}ms"`
function text(x,y,value,size=22,color=ink,anchor='start',delay=null,max=Infinity){
 const s=String(value);chars+=s
 body+=`<text x="${x}" y="${y}" fill="${color}" font-size="${Math.min(size,Math.floor(max/(.61*s.length)))}" text-anchor="${anchor}"${delay===null?'':anim(delay)}>${esc(s)}</text>`
}
function group(ms,e,draw){body+=`<g${anim(ms,e)}>`;draw();body+='</g>'}
function icon(name,x,y,n){
 const key=({HTML:'html5',CSS:'css3','VS Code':'visualstudiocode',Email:'gmail'})[name]||name.toLowerCase().replace(/[^a-z0-9]/g,'')
 const logo=icons['si'+key[0].toUpperCase()+key.slice(1)]
 const path=key==='visualstudiocode'?'M17 2L22 5V19L17 22L2 8L5 6L17 16V2L2 16L5 18L17 8':'M9 6L2 12L9 18M15 6L22 12L15 18'
 body+=`<path transform="translate(${x} ${y}) scale(${n/24})" ${logo?`fill="${ink}" d="${logo.path}"`:`fill="none" stroke="${ink}" stroke-width="2" d="${path}"`}/>`
}
function heading(title,w,stats=false){
 for(let i=0;i<3;i++)rect(34+15*i,32,11,11,q[i+2],2,i*80)
 text(96,47,title,26)
 if(stats&&demo)text(w-32,46,'Sample data',19,accent,'end')
}
async function card(id,w,h,alt,draw,url=''){
 if(url&&!/^(https:\/\/|mailto:)/.test(url))throw Error('Invalid URL')
 const item={id,alt,url,size:w===1280?100:w===630?49:23}
 const prev=rows.at(-1)
 if(prev&&prev[0].size===item.size&&prev.length<Math.floor(100/item.size))prev.push(item);else rows.push([item])
 for(const mode of ['light','dark']){
  const dark=mode==='dark'
  ;[bg,border,ink,muted,...q]=(dark?'080808 303030 FFFFFF B3B3B3 1C1C1C 393939 727272 BDBDBD FFFFFF':'FFFFFF DDDDDD 080808 555555 EEEEEE D6D6D6 A0A0A0 555555 050505').split(' ').map(x=>'#'+x)
  accent=q[4];body='';chars=alt
  draw(dark)
  if(!fonts.has(chars))fonts.set(chars,(await subset(font,chars,{targetFormat:'woff2'})).toString('base64'))
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><title>${esc(alt)}</title><style>
@font-face{font-family:JB;src:url(data:font/woff2;base64,${fonts.get(chars)}) format('woff2')}text{font-family:JB,monospace}
@media (prefers-reduced-motion:no-preference){
.pop,.flip,.fall,.line,.glow{transform-box:fill-box;transform-origin:center;animation:pop 12s both infinite}
.flip{animation-name:flip}.fall{animation-name:fall}.line{animation-name:line;transform-origin:top}.glow{animation-name:glow}
@keyframes pop{0%,98%,100%{opacity:0;transform:scale(.3)}2%{opacity:1;transform:scale(1.06)}3%,95%{opacity:1;transform:none}}
@keyframes flip{0%,98%,100%{opacity:0;transform:scaleX(0)}4%,95%{opacity:1;transform:none}}
@keyframes fall{0%,98%,100%{opacity:0;transform:translateY(-32px)}3%,95%{opacity:1;transform:none}}
@keyframes line{0%,98%,100%{transform:scaleY(0)}4%,95%{transform:none}}
@keyframes glow{0%,98%,100%{opacity:0}2%,95%{opacity:1}5%{fill:${q[1]}}10%{fill:${accent}}}}
</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="22" fill="${bg}" stroke="${border}" stroke-width="2"/>${body}</svg>`
  const path=dir+id+'-'+mode+'.svg';files.add(path);fs.writeFileSync(path,svg)
 }
}
await card('header',1280,420,`${c.name} | ${c.role} | ${c.location}`,dark=>{
 const shades=dark?['#303030','#494949','#666666','#888888','#AAAAAA','#D8D8D8','#FFFFFF']:['#000000','#222222','#454545','#666666','#929292','#BEBEBE','#DFDFDF']
 for(let i=0;i<1600;i++){
  const x=i%40,y=Math.floor(i/40),j=i*4
  const l=.299*pixels[j]+.587*pixels[j+1]+.114*pixels[j+2]
  rect(32+9*x,31+9*y,8,8,pixels[j+3]<128?q[0]:shades[Math.min(6,Math.floor(l/33))],1.6,(x+y)*19)
 }
 text(438,66,c.name.toUpperCase(),24);text(1236,66,c.openToWork?'[ OPEN TO WORK ]':'@'+c.username,21,accent,'end')
 const name=c.shortName.trim().toUpperCase();if(!/^[A-Z ]{1,12}$/.test(name))throw Error('Use up to 12 A-Z letters or spaces')
 const cols=Math.max(47,name.length*6-1),step=799/cols,side=step-2,offset=Math.floor((cols-name.length*6+1)/2)
 for(let x=0;x<cols;x++)for(let y=0;y<11;y++){
  const X=438+Math.round(x*step),Y=188+Math.round((y-5)*step-side/2),u=x-offset
  rect(X,Y,side,side,q[parseInt(hash(`${x}/${y}`),16)%9%7<5?0:1],2,12*x+20*y)
  if(y>=2&&y<=8&&u>=0&&u%6<5&&(letters[name[Math.floor(u/6)]]?.[y-2]&(16>>(u%6))))rect(X,Y,side,side,accent,2,820+x*25+y*9,'glow')
 }
 text(438,328,c.role,28,ink,'start',null,800)
 text(438,373,`${c.location}  /  @${c.username}`,23,muted)
})
await card('about',1280,370,'About: '+c.about.map(a=>a.join(' — ')).join('; '),()=>{
 heading('git log --graph',1280);text(1244,47,`NEXT / ${c.next}`,20,muted,'end')
 c.about.forEach(([s,date],i)=>{
  const y=102+i*55
  if(i<3)rect(47,y,5,56,q[2],0,i*440,'line')
  rect(39,y-11,21,21,i?q[2]:accent,4,440*i)
  text(89,y+7,hash(s),23,accent,'start',i*440)
  text(217,y+7,(i?'':'(HEAD -> main) ')+s,23,ink,'start',i*440,851);text(1240,y+7,date,21,muted,'end',440*i)
 });text(36,338,'> '+c.tagline,22,muted)
})
await card('stack',1280,94+151*Math.ceil(c.stack.length/8),c.stack.join(', '),()=>{
 heading('Stack',1280)
 c.stack.forEach((s,i)=>group(120*i,'flip',()=>{
  const x=39+151*(i%8),y=75+151*Math.floor(i/8)
  rect(x,y,139,139,q[0],14);icon(s,x+43,y+22,53);text(x+70,y+113,s,21,ink,'middle',null,128)
 }))
})
const counts=[data.commits,data.prs,data.issues,data.stars,data.repos],keys=['Commits','PRs','Issues','Stars','Repos']
const prefix=demo?'Sample data: ':''
await card('stats',630,393,prefix+keys.map((k,i)=>k+' '+counts[i]).join(', ')+`, followers ${data.followers}`,()=>{
 heading('Activity',630,true)
 counts.forEach((n,i)=>{
  const height=Math.ceil(8*Math.log1p(n)/Math.log1p(Math.max(1,...counts))),x=83+116*i
  for(let j=0;j<height;j++)for(let k=0;k<4;k++)rect(x-39+20*k,267-j*20,17,17,q[2+Math.floor(j*3/8)],3,120*i+118*j+22*k,'fall')
  text(x,255-height*20,n,25,ink,'middle',height*118+120*i,100);text(x,318,keys[i],21,ink,'middle')
 });text(32,366,`12mo activity / ${data.followers} followers`,20,muted)
})
const langs=shares(data.languages)
await card('languages',630,393,prefix+'Languages by bytes: '+langs.map(([k,n])=>k+' '+n+'%').join(', '),()=>{
 heading('Languages',630,true)
 const colors=[accent,q[3],q[2],muted,q[1],ink];let pos=0
 langs.forEach(([key,n],j)=>{
  for(let i=0;i<n;i++,pos++)rect(32+29*(pos%10),77+29*Math.floor(pos/10),25,25,colors[j],4,pos*19)
  const y=105+j*46;rect(345,y-16,18,18,colors[j],3,180*j);text(377,y,key,20,ink,'start',null,151);text(600,y,n+'%',21,muted,'end')
 });if(!langs.length)text(33,200,'No language data',23,muted)
})
const cal=data.calendar, days=cal.weeks.flatMap(w=>w.contributionDays), runs=streaks(days)
await card('streak',1280,308,`${prefix}${cal.totalContributions} contributions, current streak ${runs.current.length}, longest ${runs.best.length} days`,()=>{
 heading('Contribution calendar',1280,true)
 const fmt=d=>d.date.slice(5).replace('-','/')
 let prev='',idx=0
 cal.weeks.forEach(({contributionDays:week},x)=>{
  const month=week[0].date.slice(5,7)
  if(month!==prev&&x<51&&(x===0||x>2))text(34+x*16,101,'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[+month-1],17,muted)
  prev=month
  for(const d of week){
   const y=new Date(d.date).getUTCDay(),j=runs.best.indexOf(d),X=34+x*16,Y=119+y*16
   rect(X,Y,13,13,q[['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'].indexOf(d.contributionLevel)],3,idx++*3)
   if(j>=0)rect(X,Y,13,13,ink,3,1450+j* Math.min(105,1700/runs.best.length))
  }
 })
 text(34,273,`${days[0].date} — ${days.at(-1).date}`,19,muted);rect(692,256,16,16,ink,3);text(722,272,'Best streak',19,muted)
 ;[['Contributions',days],['Current',runs.current],['Longest',runs.best]].forEach(([label,arr],i)=>{
  const y=98+i*74;text(926,y,label,22);text(1244,y,i?arr.length+'d':cal.totalContributions,25,accent,'end',i*300)
  text(926,y+27,arr.length?fmt(arr[0])+' — '+fmt(arr.at(-1)):'No active streak',18,muted)
 })
})
await card('projects',1280,78,'Selected repositories',()=>heading('Selected repositories',1280))
for(const [i,p] of c.projects.entries())if(p)await card('project-'+i,630,247,`${p.name}: ${p.description} (${p.language})`,()=>{
 heading(p.name,630);text(590,49,'[+]',24,accent,'end')
 let line='',y=96
 for(const word of p.description.split(' ')){if((line+word).length>41){text(34,y,line,22,muted);line='';y+=30}line+=word+' '}
 text(34,y,line,22,muted);rect(35,194,17,17,q[3],5,200);text(65,211,p.language,21)
 let x=93+p.language.length*13
 p.tags.forEach((s,j)=>group(400+j*240,'pop',()=>{const w=24+s.length*12;rect(x,181,w,42,q[0],7);text(x+12,209,s,19,accent);x+=w+10}))
},p.url)
for(const [label,url] of Object.entries(c.links).filter(([,v])=>v).slice(0,4))await card('link-'+label.toLowerCase(),295,94,label,()=>{
 group(200,'flip',()=>{icon(label,29,26,42);text(91,56,label,26)})
},url)
await card('footer',1280,104,'git push origin main — Everything up-to-date',()=>{
 text(34,62,'$ git push origin main',24);for(let i=0;i<30;i++)rect(392+i*17,44,14,16,q[1+Math.floor(i/8)],3,70*i)
 text(1245,62,'Everything up-to-date',23,accent,'end',2280)
})
for(const f of fs.readdirSync(dir))if(f.endsWith('.svg')&&!files.has(dir+f))fs.unlinkSync(dir+f)
const wrap=(url,html)=>url?`<a href="${esc(url)}">${html}</a>`:html
const layout=fn=>rows.map(row=>'<p align="center">'+row.map(fn).join(' ')+'</p>').join('\n\n')
fs.writeFileSync('README.md',layout(({id,url,size,alt})=>wrap(url,`<picture><source media="(prefers-color-scheme: dark)" srcset="${dir}${id}-dark.svg"><img width="${size}%" alt="${esc(alt)}" src="${dir}${id}-light.svg"></picture>`))+'\n')
const preview=['light','dark'].map(mode=>`<section style="background:${mode==='light'?'white':'#0B0B0B'}"><main>${layout(({id,url,size,alt})=>wrap(url,`<img width="${size}%" alt="${esc(alt)}" src="data:image/svg+xml;base64,${fs.readFileSync(dir+id+'-'+mode+'.svg').toString('base64')}">`))}</main></section>`).join('')
fs.writeFileSync('preview.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(c.name)} | Profile preview</title><style>body{margin:0}section{padding:24px 10px}main{max-width:830px;margin:auto}p{margin:0 0 10px}img{vertical-align:top}</style>${preview}`)
console.log(files.size,'SVGs rendered;',demo?'sample data':'GitHub data')
