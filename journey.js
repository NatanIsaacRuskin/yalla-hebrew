// Local practice estimates. Ratings compare a learner with fixed exercise difficulties.
const skills=['Vocabulary','Reading','Listening','Grammar','Writing','Speaking']
const skillFor={hunt:1,story:1,context:1,transfer:1,listen:2,dictation:2,gender:3,verb:3,roots:3,grammar:3,write:4,build:4,chat:4,speak:5}
const offset={meaning:-110,flip:-50,match:-120,produce:65,context:70,transfer:90,dictation:120,write:110,chat:120,build:40,speak:80}
const quests=[['Get 10 right',10],['Solve 2 reading clues',2],['Recall 3 different words',3]]
const day=86400000
const date=now=>new Date(now).toLocaleDateString('en-CA')
// Seed from pre-Elo skill histories once. Subsequent answers update overall Elo
// directly so there is no hidden balance to repay at the floor.
const seed=s=>Math.round(skills.reduce((sum,k)=>sum+(s.ratings?.[k]?.score??1000),0)/skills.length)
export const peak=s=>s.peakElo??Math.max(1000,s.elo??seed(s))
export const floor=s=>peak(s)-50
export const overall=s=>Math.max(floor(s),s.elo??seed(s))
export const protectedScore=s=>overall(s)===floor(s)
export function initElo(s){
 s.peakElo=peak(s)
 s.elo=overall(s)
}
function change(score,opponent,k,right){
 const expected=1/(1+10**((opponent-score)/400))
 const delta=Math.round(k*(Number(right)-expected))
 return right?Math.max(1,delta):Math.min(-1,delta)
}
export const rating=(s,type)=>s.ratings?.[skills[skillFor[type]??0]]?.score??1000
export const difficulty=(type,level=1)=>1000+(level-1)*80+(offset[type]||0)
export function fit(s,type,level){
 const delta=difficulty(type,level)-rating(s,type)
 return Math.max(.15,1-Math.abs(delta+50)/350)
}
function daily(s,now){
 if(s.quest?.date!==date(now))s.quest={date:date(now),values:[0,0,0],ids:[]}
 return s.quest
}
function celebrate(text){
 if(typeof document==='undefined')return
 let popup=document.getElementById('milestone')
 if(!popup){
   popup=document.createElement('div')
   popup.id='milestone'
   popup.setAttribute('role','status')
   document.body.append(popup)
 }
 popup.textContent=text
 popup.hidden=false
 clearTimeout(popup.timer)
 popup.timer=setTimeout(()=>popup.hidden=true,2300)
}
export function attempt(s,type,right,level,id,now=Date.now()){
 const name=skills[skillFor[type]??0]
 const challenge=difficulty(type,level)
 const before=overall(s),high=peak(s)
 s.elo=Math.max(high-50,before+change(before,challenge,12,right))
 s.peakElo=Math.max(high,s.elo)
 if(!right&&before>high-50&&protectedScore(s))celebrate('Elo protected · Your next win counts')
 s.ratings??={}
 const r=s.ratings[name]??={score:1000,n:0,won:0}
 const best=r.peak??r.score
 const next=Math.max(best-50,r.score+change(r.score,challenge,r.n<20?32:20,right))
 r.delta=next-r.score
 r.score=next
 r.peak=Math.max(best,next)
 r.n++
 if(right)r.won++
 // Count retention only after a successful recall separated by a real interval.
 if(type==='produce'&&id){
   s.retained??={}
   const row=s.retained[id]??={}
   if(right){
     if(row.last)row.gap=Math.max(row.gap||0,Math.floor((now-row.last)/day))
     row.last=now
   }else{delete row.last;delete row.gap}
 }
 if(!right)return
 const q=daily(s,now)
 const prior=q.values.slice()
 q.values[0]++
 if(['hunt','context','story'].includes(type))q.values[1]++
 if(type==='produce'&&id&&!q.ids.includes(id)){
   q.ids.push(id)
   q.values[2]++
 }
 const just=quests.findIndex(([,n],i)=>prior[i]<n&&q.values[i]>=n)
 if(just!==-1){
   const all=quests.every(([,n],i)=>q.values[i]>=n)
   if(all)s.questDays=(s.questDays||0)+1
   celebrate(all?'✦ All three quests complete':'✦ '+quests[just][0]+' · Complete')
 }else if([10,50,100,250,500].includes(r.won))celebrate('✦ '+r.won+' wins in '+name)
}
export function memory(s,cards){
 const ids=new Set(cards.map(c=>c.id))
 const active=table=>Object.keys(table||{}).filter(id=>ids.has(id)&&table[id].reps>0)
 const produced=active(s.production)
 const recognized=new Set([...active(s.reviews),...active(s.sentences)])
 const at=n=>produced.filter(id=>s.retained?.[id]?.gap>=n)
 const applied=produced.filter(id=>recognized.has(id))
 const due=Object.keys(s.production||{}).filter(id=>ids.has(id)&&s.production[id].due<=Date.now())
   .sort((a,b)=>s.production[a].due-s.production[b].due)
 return [['Recognized',[...recognized]],['Recalled in Hebrew',produced],['Usable in both directions',applied],
   ['Recalled after 7+ days',at(7)],['Recalled after 30+ days',at(30)],['Recall due now',due]]
   .map(([title,list])=>[title,list.length,list])
}
export function questsPanel(state,el){
 const q=daily(state,Date.now())
 const box=el('section','','goals quests')
 box.append(el('b','Today’s quests'),el('small',(state.questDays||0)+' days completed'))
 quests.forEach(([label,n],i)=>{
   const value=Math.min(n,q.values[i])
   const row=el('div')
   row.append(el('span',label),el('b',value===n?'✓':value+' / '+n))
   const meter=el('progress')
   meter.max=n;meter.value=value;meter.setAttribute('aria-label',label)
   box.append(row,meter)
 })
 return box
}
export function journey({state,cards,openWord,page,el,btn,start,screen}){
 screen('My Hebrew',overall(state)+' Elo')
 page.append(el('p','Peak '+peak(state)+' · Floor '+floor(state)+' · '+(protectedScore(state)?'Protected':'Up to 50 below peak')),btn('← Temple',()=>start('temple'),'link'),questsPanel(state,el))
 const list=el('section','','goals memory')
 list.append(el('h3','Core vocabulary'))
 const index=new Map(cards.map(c=>[c.id,c]))
 for(const [label,value,ids] of memory(state,cards)){
   const panel=el('details')
   const row=el('summary')
   row.append(el('span',label),el('b',String(value)))
   panel.append(row)
   let i=0
   const more=btn('Show more',append,'link')
   function append(){
     more.remove()
     if(!value)panel.append(el('small','No words here yet. Keep practicing in the feed.'))
     for(const id of ids.slice(i,i+12)){
       const c=index.get(id)
       panel.append(btn(c.he+' · '+c.en,()=>openWord(c),'list word-link'))
       i++
     }
     if(i<value)panel.append(more)
   }
   panel.ontoggle=()=>{if(panel.open&&panel.childElementCount===1)append()}
   list.append(panel)
 }
 list.append(el('small','Usable words have both a successful recognition and a Hebrew recall. Retention requires a real gap between successful recalls. A miss restarts that word’s clock.'),btn('Review due words',()=>start('due'),'action'))
 page.append(list,el('h3','Skill ratings'))
 const board=el('section','','rating-board')
 for(const name of skills){
   const r=state.ratings?.[name]
   const cell=el('div','','panel')
   cell.append(el('small',name),el('b',r?String(r.score):'—'),el('small',r?(r.delta>0?'+':'')+r.delta+' · '+r.won+'/'+r.n+' right':'Unrated'))
   if(r)cell.append(el('small','Peak '+(r.peak??r.score)))
   board.append(cell)
 }
 page.append(board,el('p','Each graded answer updates overall Elo and one skill. At 50 below peak, misses stop costing Elo and your next win counts immediately. Harder challenges earn bigger rating gains. The first 20 attempts are provisional. Speaking is self-rated.'))
}
